/* ============================================================================
   AgriAI Pro v4.6 — Account Profile, RBAC Governance & Settings (js/settings.js)
   Renders User Profile, Permissions Matrix, Admin User Role Console,
   System/Gemini Diagnostics, Backup Tools & Hardware Safety Lockout Summary.
============================================================================ */

(function () {
  let adminUsers = [];
  let adminLoadError = "";

  async function loadSystemDiagnostics() {
    const out = { status: null, pi: null, db: null };
    try {
      const [s, p, d] = await Promise.all([
        fetch("/api/status").then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch("/api/pi/status").then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch("/api/db/stats").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      out.status = s;
      out.pi = p;
      out.db = d;
    } catch (e) {}
    return out;
  }

  async function loadAdminUsersIfAuthorized() {
    adminUsers = [];
    adminLoadError = "";
    if (!window.AgriAuth || !window.AgriAuth.hasPermission("manage_users")) return;
    try {
      const data = await window.AgriAuth.fetchAdminUsers();
      adminUsers = data.users || [];
    } catch (e) {
      adminLoadError = e.message || "Unable to fetch user list";
    }
  }

  function escapeHtml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  async function render() {
    const mount = document.getElementById("settings-module-root");
    if (!mount) return;

    const user = window.AgriAuth ? window.AgriAuth.getUser() : null;
    const authCfg = window.AgriAuth ? window.AgriAuth.getConfig() : {};
    const diag = await loadSystemDiagnostics();
    await loadAdminUsersIfAuthorized();

    const roles = (window.AgriAuth && window.AgriAuth.ROLE_MATRIX) || [];
    const isAdmin = Boolean(window.AgriAuth && window.AgriAuth.hasPermission("manage_users"));

    mount.innerHTML = `
      <div class="space-y-6">
        <!-- 1. User Account Profile & Role Card -->
        <div class="ds-card p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div class="lg:col-span-7 flex items-center gap-4">
            ${user
              ? `<div class="relative w-16 h-16 rounded-2xl bg-[var(--ds-accent-soft)] border border-[var(--ds-border-strong)] flex items-center justify-center text-lg font-extrabold text-[var(--ds-accent)] overflow-hidden shrink-0">
                  <span>${escapeHtml((user.name || user.email || "U").split(/\s+/).slice(0,2).map(p => p[0] ? p[0].toUpperCase() : "").join(""))}</span>
                  ${user.picture ? `<img src="${escapeHtml(user.picture)}" alt="" class="absolute inset-0 w-full h-full object-cover" onerror="this.remove()"/>` : ""}
                </div>`
              : `<div class="w-16 h-16 rounded-2xl bg-[var(--ds-accent-soft)] border border-[var(--ds-border-strong)] flex items-center justify-center text-sm font-bold text-[var(--ds-accent)] shrink-0">Guest</div>`
            }
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-xl font-extrabold">${user ? escapeHtml(user.name) : "Unauthenticated Session"}</h2>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--ds-accent-soft)] text-[var(--ds-accent)] border border-[var(--ds-border-strong)]">
                  ${user ? escapeHtml(user.role) : "Guest Preview"}
                </span>
              </div>
              <div class="text-xs text-[var(--ds-text-muted)] font-mono">${user ? escapeHtml(user.email) : "Sign in via Google OAuth to sync preferences across sessions"}</div>
              ${user && user.permissions ? `
                <div class="flex flex-wrap gap-1 pt-1">
                  ${user.permissions.map((p) => `<span class="px-2 py-0.5 rounded-md bg-[var(--ds-bg-subtle)] border border-[var(--ds-border)] text-[10px] font-mono">${escapeHtml(p)}</span>`).join("")}
                </div>
              ` : ""}
            </div>
          </div>
          <div class="lg:col-span-5 flex flex-wrap lg:justify-end gap-2 text-xs">
            ${user ? `
              <button type="button" onclick="AgriAuth.signOut()" class="px-4 py-2 rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-300 font-bold hover:bg-rose-500/25">Sign Out of Google Session</button>
            ` : `
              <button type="button" onclick="AgriAuth.openAuth('signin')" class="px-4 py-2 rounded-xl lime-pill-btn text-xs">Sign In with Google</button>
            `}
            <button type="button" onclick="showSection('customization')" class="px-4 py-2 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] font-semibold">Theme &amp; Studio</button>
          </div>
        </div>

        <!-- 2. System Diagnostics & Backup Exports -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div class="ds-card p-5 space-y-3 text-xs">
            <h3 class="text-base font-bold">Server, AI &amp; Gateway Diagnostics</h3>
            <div class="space-y-2">
              <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)] flex justify-between">
                <span class="text-[var(--ds-text-muted)]">Backend Status / Mode</span>
                <span class="font-mono font-bold">${diag.status ? `${diag.status.status.toUpperCase()} (${diag.status.version})` : "Offline / Static"}</span>
              </div>
              <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)] flex justify-between">
                <span class="text-[var(--ds-text-muted)]">Official GenAI SDK Key</span>
                <span class="font-mono font-bold ${diag.status?.geminiConfigured ? "text-emerald-400" : "text-amber-300"}">
                  ${diag.status?.geminiConfigured ? `Configured (${diag.status.model})` : "Missing GEMINI_API_KEY in .env"}
                </span>
              </div>
              <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)] flex justify-between">
                <span class="text-[var(--ds-text-muted)]">Google OAuth Configuration</span>
                <span class="font-mono font-bold ${authCfg.configured ? "text-emerald-400" : "text-amber-300"}">
                  ${authCfg.configured ? "OAuth Client Ready" : "Missing GOOGLE_CLIENT_ID in .env"}
                </span>
              </div>
              <div class="p-3 rounded-xl bg-[var(--ds-bg-subtle)] flex justify-between">
                <span class="text-[var(--ds-text-muted)]">Raspberry Pi 4 Central Hub</span>
                <span class="font-mono font-bold">${diag.pi ? `${diag.pi.status || "OK"} (${diag.pi.hardware_mode || "SIMULATION"})` : "Standalone Mode"}</span>
              </div>
            </div>
          </div>

          <div class="ds-card p-5 space-y-3 text-xs">
            <h3 class="text-base font-bold">Data Backups &amp; Hardware Safety Lock</h3>
            <p class="text-[var(--ds-text-muted)]">Export SQLite telemetry history, soil assay certificates, or IndexedDB local farm workspace backups.</p>
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="AgriDB && AgriDB.exportDataAsJSON()" class="px-3 py-2 rounded-xl border border-[var(--ds-border-strong)] bg-[var(--ds-accent-soft)] text-[var(--ds-accent)] font-semibold">Export Local JSON Backup</button>
              <a href="/api/db/export?table=telemetry_history" class="px-3 py-2 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] font-semibold">Telemetry CSV</a>
              <a href="/api/db/export?table=soil_measurements" class="px-3 py-2 rounded-xl border border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)] font-semibold">Soil Assays CSV</a>
            </div>
            <div class="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 space-y-1">
              <div class="font-bold text-emerald-300">Hardware Protection Invariant Active</div>
              <p class="text-[11px] text-[var(--ds-text-secondary)]">Arduino Mega pin mappings (D2 float safety, D4–D8 relays, A0–A2 inputs), rain lockout (&gt;15%), and 3-second soak limits cannot be modified from UI settings or theme callbacks.</p>
            </div>
          </div>
        </div>

        <!-- 3. Role-Based Access Governance Matrix -->
        <div class="ds-card p-5 space-y-3">
          <h3 class="text-base font-bold">AgriAI Pro Five-Tier RBAC Governance</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            ${roles.map((r) => `
              <div class="p-3 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] space-y-1">
                <div class="font-bold text-[var(--ds-accent)]">${escapeHtml(r.role)}</div>
                <p class="text-[11px] text-[var(--ds-text-muted)] leading-relaxed">${escapeHtml(r.scope)}</p>
              </div>
            `).join("")}
          </div>
        </div>

        ${isAdmin ? `
          <div class="ds-card p-5 space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-base font-bold">Administrator · User Role Management</h3>
                <p class="text-xs text-[var(--ds-text-muted)]">Assign roles across verified Google accounts persisted in SQLite.</p>
              </div>
              <button type="button" onclick="AgriSettings.render()" class="px-3 py-1.5 rounded-xl border border-[var(--ds-border)] text-xs">↻ Refresh Users</button>
            </div>
            ${adminLoadError ? `<p class="text-xs text-rose-400">${escapeHtml(adminLoadError)}</p>` : ""}
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left border-collapse">
                <thead>
                  <tr class="border-b border-[var(--ds-border)] text-[var(--ds-text-muted)]">
                    <th class="py-2 px-3">User</th>
                    <th class="py-2 px-3">Email</th>
                    <th class="py-2 px-3">Last Login</th>
                    <th class="py-2 px-3">Role Assignment</th>
                  </tr>
                </thead>
                <tbody>
                  ${adminUsers.map((u) => `
                    <tr class="border-b border-[var(--ds-border)]">
                      <td class="py-2 px-3 font-semibold">${escapeHtml(u.name)}</td>
                      <td class="py-2 px-3 font-mono">${escapeHtml(u.email)}</td>
                      <td class="py-2 px-3 font-mono text-[11px]">${escapeHtml(u.last_login_at || "-")}</td>
                      <td class="py-2 px-3">
                        <select onchange="AgriSettings.changeUserRole(${u.id}, this.value)" class="ds-input px-2 py-1 text-xs">
                          ${(authCfg.roles || []).map((rn) => `<option value="${escapeHtml(rn)}" ${u.role === rn ? "selected" : ""}>${escapeHtml(rn)}</option>`).join("")}
                        </select>
                      </td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  window.AgriSettings = {
    render,
    init: render,

    async changeUserRole(userId, newRole) {
      try {
        await window.AgriAuth.updateUserRole(userId, newRole);
        if (window.showToast) window.showToast(`Updated role to ${newRole}`, "success");
        await render();
      } catch (e) {
        if (window.showToast) window.showToast(e.message || "Failed to update user role", "error");
        await render();
      }
    },
  };
})();
