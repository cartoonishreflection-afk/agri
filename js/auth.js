/* ============================================================================
   AgriAI Pro v4.6 — Frontend Google Authentication & RBAC Session Controller
   Module: js/auth.js
   - Genuine Google Identity Services (ID Token) + OAuth2 Authorization Code flow
   - Strictly rejects fake passwordless logins or client-side admin escalation
   - Syncs user theme & dashboard layout preferences via /api/user/preferences
============================================================================ */

(function () {
  const ROLE_MATRIX = [
    { role: "Administrator", scope: "Full OS access, hardware actuation, user role governance, backups & system diagnostics" },
    { role: "Farm Manager", scope: "Multi-farm management, soil lab records, irrigation & hardware control, AI analytics" },
    { role: "Operator", scope: "Field telemetry monitoring, pump/relay execution, weather & alert acknowledgment" },
    { role: "Researcher", scope: "Agronomic datasets, soil assay logging, 171-crop database, historical CSV export & AI insights" },
    { role: "General User", scope: "Default role for all new Google accounts: read dashboard, view weather & crop library, use AgriBot & personalize own studio (no hardware actuation or admin access)" },
  ];

  const PUBLIC_ROUTES = new Set(["landing", "public-about", "public-features", "auth-signin", "auth-signup"]);

  let authConfig = {
    googleClientId: "",
    configured: false,
    codeFlowEnabled: false,
    redirectUri: "",
    requireApiAuth: false,
    roles: ROLE_MATRIX.map((r) => r.role),
    authenticated: false,
    user: null,
  };
  let currentAuthMode = "signin"; // 'signin' | 'signup'
  let pendingRedirectHash = "#section-dashboard";
  let gsiScriptLoaded = false;
  let initialized = false;

  function loadGsiScript() {
    return new Promise((resolve) => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        resolve(true);
        return;
      }
      if (gsiScriptLoaded) {
        resolve(false);
        return;
      }
      gsiScriptLoaded = true;
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(Boolean(window.google && window.google.accounts && window.google.accounts.id));
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  }

  async function syncAccountPreferences() {
    if (!authConfig.authenticated) return;
    try {
      const res = await fetch("/api/user/preferences", { credentials: "same-origin" });
      if (!res.ok) return;
      const data = await res.json();
      const prefs = data && data.preferences ? data.preferences : {};
      if (window.AgriTheme && typeof window.AgriTheme.loadFromAccountPreferences === "function") {
        window.AgriTheme.loadFromAccountPreferences(prefs);
      }
      if (window.AgriCustom && typeof window.AgriCustom.loadFromAccountPreferences === "function") {
        window.AgriCustom.loadFromAccountPreferences(prefs);
      }
    } catch (e) {}
  }

  async function handleGsiCredentialResponse(response) {
    if (!response || !response.credential) {
      showAuthStatus("No credential returned from Google Identity Services.", true);
      return;
    }
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ credential: response.credential }),
      });
      const data = await res.json();
      if (!res.ok || !data.authenticated) {
        showAuthStatus(data.error || "Google verification failed.", true);
        return;
      }
      authConfig.authenticated = true;
      authConfig.user = data.user;
      renderShellVisibility();
      renderUserHeaderBadge();
      await syncAccountPreferences();
      if (window.AgriSettings && window.AgriSettings.render) window.AgriSettings.render();
      if (window.showToast) {
        window.showToast(
          data.isNewUser
            ? `Welcome ${data.user.name}! Provisioned as General User.`
            : `Signed in as ${data.user.name}`,
          "success"
        );
      }
      const targetSection = (pendingRedirectHash || "#section-dashboard").replace(/^#section-/, "").replace(/^#/, "");
      if (window.showSection && !PUBLIC_ROUTES.has(targetSection)) {
        window.showSection(targetSection || "dashboard");
      } else if (window.showSection) {
        window.showSection("dashboard");
      }
    } catch (e) {
      showAuthStatus("Network error verifying Google sign-in.", true);
    }
  }

  function showAuthStatus(message, isError) {
    const box = document.getElementById("auth-status-banner");
    if (!box) return;
    box.className = `p-3 rounded-xl text-xs font-medium border ${
      isError
        ? "bg-rose-500/15 border-rose-500/40 text-rose-300"
        : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
    }`;
    box.textContent = message;
    box.classList.remove("hidden");
  }

  function renderShellVisibility() {
    const publicShell = document.getElementById("public-shell");
    const appWorkspace = document.getElementById("app-workspace");
    if (!publicShell || !appWorkspace) return;

    const authed = Boolean(authConfig.authenticated && authConfig.user);
    let showApp = false;
    if (authed) {
      const hashRoute = (window.location.hash || "").replace("#", "");
      if (PUBLIC_ROUTES.has(hashRoute) && !hashRoute.startsWith("auth-")) {
        publicShell.classList.remove("hidden");
        appWorkspace.classList.add("hidden");
      } else {
        publicShell.classList.add("hidden");
        appWorkspace.classList.remove("hidden");
        showApp = true;
      }
    } else {
      publicShell.classList.remove("hidden");
      appWorkspace.classList.add("hidden");
    }
    if (document.body) {
      document.body.classList.toggle("post-login-active", showApp);
    }
  }

  function renderUserHeaderBadge() {
    const slot = document.getElementById("topbar-user-profile-slot");
    if (!slot) return;
    const u = authConfig.user;
    if (!u) {
      slot.innerHTML = `
        <button type="button" onclick="AgriAuth.openAuth('signin')" class="px-3.5 py-1.5 rounded-full text-xs font-bold lime-pill-btn whitespace-nowrap shrink-0">
          Sign in with Google
        </button>
      `;
      return;
    }
    const initials = (u.name || u.email || "U")
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0] ? p[0].toUpperCase() : "")
      .join("");
    const avatarHtml = u.picture
      ? `<span class="relative inline-flex items-center justify-center w-7 h-7 rounded-full bg-[var(--ds-accent-soft)] text-[var(--ds-accent)] text-[11px] font-bold overflow-hidden border border-[var(--ds-border-strong)] shrink-0">${initials}<img src="${escapeHtml(u.picture)}" alt="" class="absolute inset-0 w-full h-full object-cover" onerror="this.remove()"/></span>`
      : `<span class="w-7 h-7 rounded-full bg-[var(--ds-accent)] text-white text-xs font-bold flex items-center justify-center shrink-0">${initials}</span>`;
    const gearSvg = window.AgriIcons ? window.AgriIcons.svg("settings", "w-3.5 h-3.5") : "Set";

    slot.innerHTML = `
      <div class="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-full border border-[var(--ds-border)] bg-[var(--ds-bg-card)] whitespace-nowrap shrink-0">
        ${avatarHtml}
        <div class="hidden xl:block leading-tight text-left">
          <div class="text-xs font-bold max-w-[96px] truncate">${escapeHtml(u.name)}</div>
          <div class="text-[10px] text-[var(--ds-accent)] font-semibold">${escapeHtml(u.role)}</div>
        </div>
        <button type="button" onclick="showSection('settings')" title="Account & Settings" aria-label="Account Settings" class="p-1.5 rounded-full hover:bg-[var(--ds-bg-subtle)] text-[var(--ds-text-muted)] hover:text-[var(--ds-text-primary)]">${gearSvg}</button>
        <button type="button" onclick="AgriAuth.signOut()" title="Sign Out" class="text-[11px] px-2 py-1 rounded-full hover:bg-rose-500/20 text-rose-400 font-semibold whitespace-nowrap">Sign Out</button>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function renderAuthCard(mode) {
    currentAuthMode = mode === "signup" ? "signup" : "signin";
    const container = document.getElementById("auth-view-root");
    if (!container) return;

    const isSignUp = currentAuthMode === "signup";
    const oauthReady = Boolean(authConfig.configured && authConfig.googleClientId);
    const codeReady = Boolean(authConfig.codeFlowEnabled);
    const oauthLoginUrl = `/api/auth/google/login?next=${encodeURIComponent(pendingRedirectHash || "#section-dashboard")}`;

    container.innerHTML = `
      <div class="max-w-lg mx-auto ds-card p-6 sm:p-8 space-y-6">
        <div class="text-center space-y-2">
          <div class="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-2xl bg-[var(--ds-accent-soft)] border border-[var(--ds-border-strong)]">🌱</div>
          <h2 class="text-2xl font-extrabold">${isSignUp ? "Create your AgriAI Pro Account" : "Sign in to AgriAI Pro"}</h2>
          <p class="text-xs text-[var(--ds-text-muted)]">
            Protected agricultural operating system workspace. Authenticate with your verified Google account — no separate passwords needed or stored.
          </p>
        </div>

        <div id="auth-status-banner" class="hidden"></div>

        <!-- Tabs: Sign In / Sign Up -->
        <div class="grid grid-cols-2 gap-2 p-1 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] text-xs font-bold">
          <button type="button" onclick="AgriAuth.openAuth('signin')" class="py-2 rounded-lg transition-all ${!isSignUp ? "bg-[var(--ds-accent)] text-white shadow" : "text-[var(--ds-text-muted)]"}">Sign In</button>
          <button type="button" onclick="AgriAuth.openAuth('signup')" class="py-2 rounded-lg transition-all ${isSignUp ? "bg-[var(--ds-accent)] text-white shadow" : "text-[var(--ds-text-muted)]"}">Sign Up with Google</button>
        </div>

        ${oauthReady ? `
          <div class="space-y-4">
            <div id="gsi-button-slot" class="flex justify-center min-h-[44px]"></div>
            ${codeReady ? `
              <a href="${oauthLoginUrl}" class="w-full py-2.5 px-4 rounded-xl border border-[var(--ds-border-strong)] bg-[var(--ds-bg-subtle)] hover:bg-[var(--ds-accent-soft)] flex items-center justify-center gap-2.5 text-sm font-semibold transition-all">
                <span>🔐</span>
                <span>${isSignUp ? "Continue with Google OAuth 2.0 (Sign Up)" : "Continue with Google OAuth 2.0 (Redirect)"}</span>
              </a>
            ` : ""}
          </div>
        ` : `
          <div class="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 space-y-2.5 text-xs">
            <div class="font-bold text-amber-300 flex items-center gap-2">
              <span>⚠️</span>
              <span>Google OAuth Not Yet Configured on Server</span>
            </div>
            <p class="text-[var(--ds-text-secondary)] leading-relaxed">
              AgriAI Pro only uses genuine Google Authentication and does not invent mock logins. Configure <code class="font-mono px-1 py-0.5 rounded bg-black/30">GOOGLE_CLIENT_ID</code> and your OAuth client credentials in the server <code class="font-mono">.env</code> file to enable Sign In &amp; Sign Up with Google.
            </p>
            <div class="p-2.5 rounded-xl bg-black/25 font-mono text-[11px] space-y-1 text-[var(--ds-text-secondary)]">
              <div>Origin: ${window.location.origin}</div>
              <div>Callback: ${window.location.origin}/api/auth/google/callback</div>
            </div>
          </div>
        `}

        <!-- Honest RBAC Security Notice -->
        <div class="p-3.5 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] text-[11px] space-y-1.5 text-[var(--ds-text-muted)]">
          <div class="font-bold text-[var(--ds-text-primary)]">Role Security &amp; Access Governance</div>
          <p>New Google accounts automatically start with the <strong class="text-[var(--ds-accent)]">General User</strong> role. Administrator, Farm Manager, Operator, and Researcher privileges are never auto-granted and require explicit Administrator elevation.</p>
        </div>

        <div class="text-center pt-1">
          <button type="button" onclick="AgriAuth.openPublicPage('landing')" class="text-xs font-semibold text-[var(--ds-accent)] hover:underline">
            ← Back to Public Platform Overview
          </button>
        </div>
      </div>
    `;

    // Check URL hash query error if redirected back from failed Google OAuth
    const hash = window.location.hash || "";
    if (hash.includes("error=")) {
      const m = hash.match(/error=([^&]+)/);
      if (m) showAuthStatus(`Google authentication declined or failed (${decodeURIComponent(m[1])}).`, true);
    }

    if (oauthReady) {
      const loaded = await loadGsiScript();
      const slot = document.getElementById("gsi-button-slot");
      if (loaded && slot && window.google && window.google.accounts && window.google.accounts.id) {
        window.google.accounts.id.initialize({
          client_id: authConfig.googleClientId,
          callback: handleGsiCredentialResponse,
          auto_select: false,
        });
        window.google.accounts.id.renderButton(slot, {
          theme: "filled_black",
          size: "large",
          shape: "pill",
          text: isSignUp ? "signup_with" : "continue_with",
          width: 320,
        });
      }
    }
  }

  window.AgriAuth = {
    ROLE_MATRIX,
    PUBLIC_ROUTES,

    async init() {
      if (initialized) return authConfig;
      initialized = true;
      try {
        const res = await fetch("/api/auth/config", { credentials: "same-origin", cache: "no-store" });
        if (res.ok) {
          authConfig = await res.json();
        }
      } catch (e) {}
      renderUserHeaderBadge();
      renderShellVisibility();
      if (authConfig.authenticated) {
        await syncAccountPreferences();
      }
      return authConfig;
    },

    async refresh() {
      try {
        const res = await fetch("/api/auth/config", { credentials: "same-origin", cache: "no-store" });
        if (res.ok) authConfig = await res.json();
      } catch (e) {}
      renderUserHeaderBadge();
      renderShellVisibility();
      return authConfig;
    },

    getConfig() {
      return { ...authConfig };
    },

    getUser() {
      return authConfig.user ? { ...authConfig.user } : null;
    },

    isAuthenticated() {
      return Boolean(authConfig.authenticated && authConfig.user);
    },

    hasPermission(perm) {
      if (!this.isAuthenticated()) return false;
      const perms = authConfig.user.permissions || [];
      return perms.includes(perm);
    },

    requireAuthenticatedOrRedirect(targetSectionId) {
      if (this.isAuthenticated()) return true;
      pendingRedirectHash = `#section-${String(targetSectionId || "dashboard").replace(/^section-/, "")}`;
      this.openAuth("signin", pendingRedirectHash);
      return false;
    },

    openPublicPage(pageId) {
      const publicShell = document.getElementById("public-shell");
      const appWorkspace = document.getElementById("app-workspace");
      if (publicShell && appWorkspace) {
        publicShell.classList.remove("hidden");
        appWorkspace.classList.add("hidden");
      }
      document.body.classList.remove("post-login-active");
      window.location.hash = `#${pageId}`;
      if (window.AgriLanding && typeof window.AgriLanding.showPublicView === "function") {
        window.AgriLanding.showPublicView(pageId);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    },

    openAuth(mode = "signin", nextHash = null) {
      if (nextHash) pendingRedirectHash = nextHash;
      const targetId = mode === "signup" ? "auth-signup" : "auth-signin";
      const publicShell = document.getElementById("public-shell");
      const appWorkspace = document.getElementById("app-workspace");
      if (publicShell && appWorkspace) {
        publicShell.classList.remove("hidden");
        appWorkspace.classList.add("hidden");
      }
      document.body.classList.remove("post-login-active");
      if (window.AgriLanding && typeof window.AgriLanding.showPublicView === "function") {
        window.AgriLanding.showPublicView(targetId);
      }
      renderAuthCard(mode);
      window.location.hash = `#${targetId}`;
      window.scrollTo({ top: 0, behavior: "smooth" });
    },

    async signOut() {
      try {
        await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: "{}" });
      } catch (e) {}
      authConfig.authenticated = false;
      authConfig.user = null;
      renderUserHeaderBadge();
      renderShellVisibility();
      this.openPublicPage("landing");
      if (window.showToast) window.showToast("Signed out safely.", "info");
    },

    async fetchAdminUsers() {
      const res = await fetch("/api/admin/users", { credentials: "same-origin" });
      if (!res.ok) throw new Error((await res.json()).error || "Forbidden");
      return res.json();
    },

    async updateUserRole(userId, role) {
      const res = await fetch("/api/admin/users/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ userId, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update role");
      return data;
    },

    renderAuthCard,
    renderUserHeaderBadge,
    renderShellVisibility,
  };
})();
