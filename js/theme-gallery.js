/**
 * AgriAI Pro v4.5 - Dashboard Template Gallery & Visual Customisation System
 * Provides Blogger/Wix-style theme selection, live miniature previews,
 * deep design token customisation, background image controls, and persistent storage.
 */

const THEME_TEMPLATES = [
  // =========================================================================
  // CATEGORY A: SOLID COLOUR TEMPLATES
  // =========================================================================
  {
    id: "solid_minimal_light",
    name: "Nordic White & Field Green",
    category: "solid",
    categoryName: "Solid Colour",
    isLight: true,
    desc: "Crisp white minimalist background with field emerald accents, airy spacing and high-contrast dark typography.",
    palette: ["#ffffff", "#f1f5f9", "#10b981", "#059669", "#0f172a"],
    tokens: {
      bgColor: "#f8fafc",
      bgImage: "none",
      overlayColor: "transparent",
      cardBg: "#ffffff",
      cardBlur: "0px",
      cardBorder: "1px solid #e2e8f0",
      cardRadius: "1rem",
      cardShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -4px rgba(0, 0, 0, 0.05)",
      primary: "#10b981",
      secondary: "#0284c7",
      accent: "#f59e0b",
      textMain: "#0f172a",
      textMuted: "#64748b",
      sidebarBg: "#ffffff",
      sidebarBorder: "1px solid #e2e8f0",
      headerBg: "#ffffff",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "solid_charcoal_emerald",
    name: "Charcoal & Vivid Emerald",
    category: "solid",
    categoryName: "Solid Colour",
    isLight: false,
    desc: "Substantial dark charcoal slate panels with bright luminescent emerald buttons and crisp white readings.",
    palette: ["#0f172a", "#1e293b", "#10b981", "#34d399", "#f8fafc"],
    tokens: {
      bgColor: "#090d16",
      bgImage: "none",
      overlayColor: "transparent",
      cardBg: "#0f172a",
      cardBlur: "0px",
      cardBorder: "1px solid #1e293b",
      cardRadius: "1.25rem",
      cardShadow: "0 15px 25px -5px rgba(0, 0, 0, 0.5)",
      primary: "#10b981",
      secondary: "#06b6d4",
      accent: "#f59e0b",
      textMain: "#f8fafc",
      textMuted: "#94a3b8",
      sidebarBg: "#090d16",
      sidebarBorder: "1px solid #1e293b",
      headerBg: "#0f172a",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "solid_navy_blue",
    name: "Oceanic Deep Navy & Sapphire",
    category: "solid",
    categoryName: "Solid Colour",
    isLight: false,
    desc: "Maritime deep navy backdrop with sapphire blue and electric cyan telemetry telemetry cards.",
    palette: ["#070d1e", "#0f1d3e", "#0284c7", "#38bdf8", "#e0f2fe"],
    tokens: {
      bgColor: "#070d1e",
      bgImage: "none",
      overlayColor: "transparent",
      cardBg: "#0f1d3e",
      cardBlur: "0px",
      cardBorder: "1px solid #1e3a8a",
      cardRadius: "1.25rem",
      cardShadow: "0 20px 25px -5px rgba(2, 6, 23, 0.7)",
      primary: "#38bdf8",
      secondary: "#0284c7",
      accent: "#3b82f6",
      textMain: "#f0f9ff",
      textMuted: "#93c5fd",
      sidebarBg: "#070d1e",
      sidebarBorder: "1px solid #1e3a8a",
      headerBg: "#0f1d3e",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "solid_beige_forest",
    name: "Organic Linen & Forest Pine",
    category: "solid",
    categoryName: "Solid Colour",
    isLight: true,
    desc: "Warm natural unbleached linen background with deep British racing green accents and terracotta highlights.",
    palette: ["#f7f4ee", "#ede6d8", "#1b4332", "#2d6a4f", "#2b2823"],
    tokens: {
      bgColor: "#f7f4ee",
      bgImage: "none",
      overlayColor: "transparent",
      cardBg: "#ffffff",
      cardBlur: "0px",
      cardBorder: "1px solid #dcd4c3",
      cardRadius: "1.25rem",
      cardShadow: "0 10px 15px -3px rgba(60, 40, 20, 0.06)",
      primary: "#1b4332",
      secondary: "#2d6a4f",
      accent: "#b45309",
      textMain: "#1f1d1a",
      textMuted: "#666055",
      sidebarBg: "#ede6d8",
      sidebarBorder: "1px solid #dcd4c3",
      headerBg: "#ffffff",
      fontFamily: "font-serif-editorial",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "solid_black_gold",
    name: "Imperial Obsidian & Sovereign Gold",
    category: "solid",
    categoryName: "Solid Colour",
    isLight: false,
    desc: "Luxury pitch black obsidian aesthetic with polished champagne gold accents and refined metallic trims.",
    palette: ["#050505", "#141414", "#f59e0b", "#fbbf24", "#fafaf9"],
    tokens: {
      bgColor: "#050505",
      bgImage: "none",
      overlayColor: "transparent",
      cardBg: "#121212",
      cardBlur: "0px",
      cardBorder: "1px solid #292524",
      cardRadius: "1rem",
      cardShadow: "0 20px 30px -10px rgba(0, 0, 0, 0.9)",
      primary: "#f59e0b",
      secondary: "#d97706",
      accent: "#fbbf24",
      textMain: "#fafaf9",
      textMuted: "#a8a29e",
      sidebarBg: "#0a0a0a",
      sidebarBorder: "1px solid #292524",
      headerBg: "#121212",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  },

  // =========================================================================
  // CATEGORY B: GRADIENT TEMPLATES
  // =========================================================================
  {
    id: "gradient_aurora_emerald",
    name: "Emerald Aurora Borealis",
    category: "gradient",
    categoryName: "Gradient",
    isLight: false,
    desc: "Smooth atmospheric dark green-to-teal night sky gradient with luminous translucent glass cards.",
    palette: ["#064e3b", "#022c22", "#090d14", "#10b981", "#34d399"],
    tokens: {
      bgColor: "#090d14",
      bgImage: "linear-gradient(135deg, #064e3b 0%, #022c22 40%, #090d14 100%)",
      overlayColor: "rgba(9, 13, 20, 0.4)",
      cardBg: "rgba(15, 23, 42, 0.78)",
      cardBlur: "16px",
      cardBorder: "1px solid rgba(16, 185, 129, 0.25)",
      cardRadius: "1.5rem",
      cardShadow: "0 20px 30px -8px rgba(0, 0, 0, 0.6), 0 0 15px rgba(16, 185, 129, 0.1)",
      primary: "#10b981",
      secondary: "#14b8a6",
      accent: "#f59e0b",
      textMain: "#f8fafc",
      textMuted: "#94a3b8",
      sidebarBg: "rgba(2, 44, 34, 0.85)",
      sidebarBorder: "1px solid rgba(16, 185, 129, 0.2)",
      headerBg: "rgba(6, 78, 59, 0.65)",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "gradient_cyber_teal",
    name: "Oceanic Teal & Electric Cyan",
    category: "gradient",
    categoryName: "Gradient",
    isLight: false,
    desc: "Deep undersea blue-to-teal gradient with cybernetic cyan indicators and neon telemetry charts.",
    palette: ["#083344", "#0f172a", "#020617", "#06b6d4", "#38bdf8"],
    tokens: {
      bgColor: "#020617",
      bgImage: "linear-gradient(135deg, #083344 0%, #0f172a 55%, #020617 100%)",
      overlayColor: "rgba(2, 6, 23, 0.4)",
      cardBg: "rgba(15, 23, 42, 0.78)",
      cardBlur: "16px",
      cardBorder: "1px solid rgba(6, 182, 212, 0.25)",
      cardRadius: "1.5rem",
      cardShadow: "0 20px 30px -8px rgba(0, 0, 0, 0.6)",
      primary: "#06b6d4",
      secondary: "#38bdf8",
      accent: "#a855f7",
      textMain: "#f0fdfa",
      textMuted: "#94a3b8",
      sidebarBg: "rgba(15, 23, 42, 0.85)",
      sidebarBorder: "1px solid rgba(6, 182, 212, 0.2)",
      headerBg: "rgba(8, 51, 68, 0.65)",
      fontFamily: "font-mono-tech",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "gradient_sunset_harvest",
    name: "Golden Harvest Twilight",
    category: "gradient",
    categoryName: "Gradient",
    isLight: false,
    desc: "Evocative agricultural sunset with violet twilight horizons and rich warm harvest orange buttons.",
    palette: ["#3b0764", "#1e1b4b", "#0c0a09", "#f97316", "#fbbf24"],
    tokens: {
      bgColor: "#0c0a09",
      bgImage: "linear-gradient(135deg, #3b0764 0%, #1e1b4b 45%, #0c0a09 100%)",
      overlayColor: "rgba(12, 10, 9, 0.4)",
      cardBg: "rgba(24, 24, 27, 0.8)",
      cardBlur: "16px",
      cardBorder: "1px solid rgba(249, 115, 22, 0.25)",
      cardRadius: "1.5rem",
      cardShadow: "0 20px 30px -8px rgba(0, 0, 0, 0.7)",
      primary: "#f97316",
      secondary: "#fbbf24",
      accent: "#e11d48",
      textMain: "#fff7ed",
      textMuted: "#a1a1aa",
      sidebarBg: "rgba(30, 27, 75, 0.85)",
      sidebarBorder: "1px solid rgba(249, 115, 22, 0.2)",
      headerBg: "rgba(59, 7, 100, 0.65)",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "gradient_soft_mist",
    name: "Modern Morning Mist & Sage",
    category: "gradient",
    categoryName: "Gradient",
    isLight: false,
    desc: "Atmospheric dawn mist gradient flowing into deep slate and sage green with crisp luminescent accents.",
    palette: ["#1e293b", "#0f172a", "#334155", "#4ade80", "#a7f3d0"],
    tokens: {
      bgColor: "#090d14",
      bgImage: "linear-gradient(160deg, #1e293b 0%, #0f172a 60%, #020617 100%)",
      overlayColor: "rgba(9, 13, 20, 0.35)",
      cardBg: "rgba(15, 23, 42, 0.85)",
      cardBlur: "16px",
      cardBorder: "1px solid rgba(148, 163, 184, 0.2)",
      cardRadius: "1.25rem",
      cardShadow: "0 20px 30px -5px rgba(0, 0, 0, 0.5)",
      primary: "#4ade80",
      secondary: "#38bdf8",
      accent: "#f59e0b",
      textMain: "#f8fafc",
      textMuted: "#94a3b8",
      sidebarBg: "rgba(15, 23, 42, 0.9)",
      sidebarBorder: "1px solid rgba(148, 163, 184, 0.2)",
      headerBg: "rgba(30, 41, 59, 0.75)",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  },

  // =========================================================================
  // CATEGORY C: GRAPHIC & PATTERN-BASED TEMPLATES
  // =========================================================================
  {
    id: "graphic_technical_grid",
    name: "Precision CAD Agri-Grid",
    category: "graphic",
    categoryName: "Graphic Pattern",
    isLight: false,
    desc: "Technical dark blueprint grid with coordinate subdivisions, monospace engineering font, and terminal greens.",
    palette: ["#020617", "#0f172a", "#10b981", "#22c55e", "#64748b"],
    tokens: {
      bgColor: "#020617",
      bgImage: `radial-gradient(rgba(16, 185, 129, 0.12) 1px, transparent 1px), linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)`,
      bgSize: "32px 32px, 64px 64px, 64px 64px",
      overlayColor: "rgba(2, 6, 23, 0.6)",
      cardBg: "rgba(15, 23, 42, 0.92)",
      cardBlur: "8px",
      cardBorder: "1px solid rgba(16, 185, 129, 0.35)",
      cardRadius: "0.5rem",
      cardShadow: "0 10px 20px -5px rgba(0, 0, 0, 0.8)",
      primary: "#10b981",
      secondary: "#22c55e",
      accent: "#06b6d4",
      textMain: "#f8fafc",
      textMuted: "#94a3b8",
      sidebarBg: "#020617",
      sidebarBorder: "1px solid rgba(16, 185, 129, 0.3)",
      headerBg: "rgba(15, 23, 42, 0.95)",
      fontFamily: "font-mono-tech",
      fontScale: 0.95,
      density: "compact"
    }
  },
  {
    id: "graphic_botanical_leaves",
    name: "Botanical Leaf Structure",
    category: "graphic",
    categoryName: "Graphic Pattern",
    isLight: false,
    desc: "Abstract botanical chlorophyll cell motif with deep dark foliage tones and organic frosted card panels.",
    palette: ["#061a12", "#0c2b1e", "#10b981", "#86efac", "#dcfce7"],
    tokens: {
      bgColor: "#061a12",
      bgImage: `radial-gradient(circle at 20% 30%, rgba(16, 185, 129, 0.15) 0%, transparent 40%), radial-gradient(circle at 80% 70%, rgba(6, 182, 212, 0.1) 0%, transparent 45%)`,
      overlayColor: "rgba(6, 26, 18, 0.5)",
      cardBg: "rgba(12, 43, 30, 0.8)",
      cardBlur: "18px",
      cardBorder: "1px solid rgba(16, 185, 129, 0.25)",
      cardRadius: "1.75rem",
      cardShadow: "0 20px 30px -10px rgba(0, 0, 0, 0.7)",
      primary: "#10b981",
      secondary: "#86efac",
      accent: "#facc15",
      textMain: "#f0fdf4",
      textMuted: "#a7f3d0",
      sidebarBg: "rgba(6, 26, 18, 0.9)",
      sidebarBorder: "1px solid rgba(16, 185, 129, 0.25)",
      headerBg: "rgba(12, 43, 30, 0.8)",
      fontFamily: "font-agri-clean",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "graphic_hex_matrix",
    name: "Agronomic Honeycomb Matrix",
    category: "graphic",
    categoryName: "Graphic Pattern",
    isLight: false,
    desc: "Hexagonal cell telemetry overlay reminiscent of honeycomb and soil porous matrices with neon lime borders.",
    palette: ["#022c22", "#064e3b", "#10b981", "#84cc16", "#f0fdf4"],
    tokens: {
      bgColor: "#021c16",
      bgImage: "radial-gradient(circle at 50% 50%, rgba(132, 204, 22, 0.08) 2px, transparent 2px)",
      bgSize: "28px 28px",
      overlayColor: "rgba(2, 28, 22, 0.5)",
      cardBg: "rgba(6, 78, 59, 0.8)",
      cardBlur: "16px",
      cardBorder: "1px solid rgba(132, 204, 22, 0.3)",
      cardRadius: "1.25rem",
      cardShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.7)",
      primary: "#84cc16",
      secondary: "#10b981",
      accent: "#eab308",
      textMain: "#f0fdf4",
      textMuted: "#bbf7d0",
      sidebarBg: "rgba(2, 28, 22, 0.95)",
      sidebarBorder: "1px solid rgba(132, 204, 22, 0.25)",
      headerBg: "rgba(6, 78, 59, 0.85)",
      fontFamily: "font-mono-tech",
      fontScale: 1.0,
      density: "comfortable"
    }
  },

  // =========================================================================
  // CATEGORY D: PHOTOGRAPHY-BASED TEMPLATES
  // =========================================================================
  {
    id: "photo_wheat_sunset",
    name: "Golden Wheat Sunset Landscape",
    category: "photo",
    categoryName: "Photography",
    isLight: false,
    desc: "Full-bleed golden hour landscape photography of ripe cereal fields with frosted translucent glass cards.",
    palette: ["#1c1917", "#292524", "#f59e0b", "#d97706", "#fef3c7"],
    tokens: {
      bgColor: "#1c1917",
      bgImage: "url('https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=1920&auto=format&fit=crop&q=85')",
      bgSize: "cover",
      bgPosition: "center center",
      overlayColor: "rgba(12, 10, 9, 0.78)",
      cardBg: "rgba(28, 25, 23, 0.82)",
      cardBlur: "20px",
      cardBorder: "1px solid rgba(245, 158, 11, 0.3)",
      cardRadius: "1.5rem",
      cardShadow: "0 25px 35px -10px rgba(0, 0, 0, 0.8)",
      primary: "#f59e0b",
      secondary: "#fbbf24",
      accent: "#10b981",
      textMain: "#fffbeb",
      textMuted: "#d6d3d1",
      sidebarBg: "rgba(28, 25, 23, 0.92)",
      sidebarBorder: "1px solid rgba(245, 158, 11, 0.25)",
      headerBg: "rgba(28, 25, 23, 0.85)",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "photo_hitech_greenhouse",
    name: "Automated Hydroponic Polyhouse",
    category: "photo",
    categoryName: "Photography",
    isLight: false,
    desc: "Modern greenhouse photography with automated LED arrays, glass architecture, and cyan cyber telemetry.",
    palette: ["#0f172a", "#1e293b", "#06b6d4", "#10b981", "#e0f2fe"],
    tokens: {
      bgColor: "#090d14",
      bgImage: "url('https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=1920&auto=format&fit=crop&q=85')",
      bgSize: "cover",
      bgPosition: "center center",
      overlayColor: "rgba(9, 13, 20, 0.82)",
      cardBg: "rgba(15, 23, 42, 0.82)",
      cardBlur: "20px",
      cardBorder: "1px solid rgba(6, 182, 212, 0.3)",
      cardRadius: "1.5rem",
      cardShadow: "0 25px 35px -10px rgba(0, 0, 0, 0.8)",
      primary: "#06b6d4",
      secondary: "#10b981",
      accent: "#38bdf8",
      textMain: "#f8fafc",
      textMuted: "#94a3b8",
      sidebarBg: "rgba(15, 23, 42, 0.94)",
      sidebarBorder: "1px solid rgba(6, 182, 212, 0.25)",
      headerBg: "rgba(15, 23, 42, 0.88)",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "photo_fertile_soil",
    name: "Fertile Loam Soil & Seedling",
    category: "photo",
    categoryName: "Photography",
    isLight: false,
    desc: "Macro focus photography of rich organic topsoil and young emerging sprouts with high-contrast text overlays.",
    palette: ["#1c1917", "#292524", "#84cc16", "#22c55e", "#fef08a"],
    tokens: {
      bgColor: "#14110f",
      bgImage: "url('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1920&auto=format&fit=crop&q=85')",
      bgSize: "cover",
      bgPosition: "center center",
      overlayColor: "rgba(20, 17, 15, 0.8)",
      cardBg: "rgba(28, 25, 23, 0.84)",
      cardBlur: "18px",
      cardBorder: "1px solid rgba(132, 204, 22, 0.3)",
      cardRadius: "1.5rem",
      cardShadow: "0 25px 35px -10px rgba(0, 0, 0, 0.85)",
      primary: "#84cc16",
      secondary: "#22c55e",
      accent: "#f59e0b",
      textMain: "#fefce8",
      textMuted: "#d6d3d1",
      sidebarBg: "rgba(20, 17, 15, 0.94)",
      sidebarBorder: "1px solid rgba(132, 204, 22, 0.25)",
      headerBg: "rgba(28, 25, 23, 0.88)",
      fontFamily: "font-agri-clean",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "photo_drone_aerial",
    name: "Drone Aerial Pivot Irrigation",
    category: "photo",
    categoryName: "Photography",
    isLight: false,
    desc: "Breathtaking high-altitude drone photography of circular pivot irrigation fields with crystal cyan telemetry accents.",
    palette: ["#09121a", "#0f202f", "#0ea5e9", "#10b981", "#e0f2fe"],
    tokens: {
      bgColor: "#09121a",
      bgImage: "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920&auto=format&fit=crop&q=85')",
      bgSize: "cover",
      bgPosition: "center center",
      overlayColor: "rgba(9, 18, 26, 0.82)",
      cardBg: "rgba(15, 32, 47, 0.85)",
      cardBlur: "18px",
      cardBorder: "1px solid rgba(14, 165, 233, 0.3)",
      cardRadius: "1.5rem",
      cardShadow: "0 25px 35px -10px rgba(0, 0, 0, 0.85)",
      primary: "#0ea5e9",
      secondary: "#10b981",
      accent: "#38bdf8",
      textMain: "#f0f9ff",
      textMuted: "#94a3b8",
      sidebarBg: "rgba(9, 18, 26, 0.95)",
      sidebarBorder: "1px solid rgba(14, 165, 233, 0.25)",
      headerBg: "rgba(15, 32, 47, 0.9)",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  },

  // =========================================================================
  // CATEGORY E: PREMIUM DARK TEMPLATES
  // =========================================================================
  {
    id: "premium_midnight_glass",
    name: "Midnight Obsidian Glassmorphism",
    category: "dark",
    categoryName: "Premium Dark",
    isLight: false,
    desc: "Our flagship default: deep obsidian neutrals (#090d14), frosted 20px blur glass panels, and vibrant emerald accents.",
    palette: ["#090d14", "#0f172a", "#10b981", "#059669", "#34d399"],
    tokens: {
      bgColor: "#090d14",
      bgImage: "radial-gradient(circle at 50% 20%, rgba(16, 185, 129, 0.08) 0%, transparent 60%)",
      overlayColor: "transparent",
      cardBg: "rgba(15, 23, 42, 0.82)",
      cardBlur: "16px",
      cardBorder: "1px solid rgba(30, 41, 59, 0.8)",
      cardRadius: "1.5rem",
      cardShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)",
      primary: "#10b981",
      secondary: "#06b6d4",
      accent: "#f59e0b",
      textMain: "#f8fafc",
      textMuted: "#94a3b8",
      sidebarBg: "rgba(15, 23, 42, 0.95)",
      sidebarBorder: "1px solid rgba(30, 41, 59, 0.7)",
      headerBg: "rgba(15, 23, 42, 0.9)",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "premium_carbon_cyan",
    name: "Carbon Matrix & Electric Cyan",
    category: "dark",
    categoryName: "Premium Dark",
    isLight: false,
    desc: "Sleek aerospace carbon fiber weave with high-voltage cyan glow, sharp responsive telemetry gauges, and ultra-deep contrast.",
    palette: ["#04070c", "#0a101d", "#06b6d4", "#38bdf8", "#ffffff"],
    tokens: {
      bgColor: "#04070c",
      bgImage: "radial-gradient(#0e1b2d 1px, transparent 1px)",
      bgSize: "16px 16px",
      overlayColor: "transparent",
      cardBg: "rgba(10, 16, 29, 0.88)",
      cardBlur: "20px",
      cardBorder: "1px solid rgba(6, 182, 212, 0.3)",
      cardRadius: "1.25rem",
      cardShadow: "0 25px 40px -10px rgba(0, 0, 0, 0.9)",
      primary: "#06b6d4",
      secondary: "#38bdf8",
      accent: "#a855f7",
      textMain: "#ffffff",
      textMuted: "#94a3b8",
      sidebarBg: "rgba(4, 7, 12, 0.96)",
      sidebarBorder: "1px solid rgba(6, 182, 212, 0.25)",
      headerBg: "rgba(10, 16, 29, 0.92)",
      fontFamily: "font-mono-tech",
      fontScale: 1.0,
      density: "comfortable"
    }
  },
  {
    id: "premium_forest_shadow",
    name: "Midnight Canopy & Luminescent Lime",
    category: "dark",
    categoryName: "Premium Dark",
    isLight: false,
    desc: "Ultra-deep forest canopy backdrop with luminescent lime accents and frosted organic glass cards.",
    palette: ["#03140d", "#062217", "#84cc16", "#22c55e", "#ecfccb"],
    tokens: {
      bgColor: "#03140d",
      bgImage: "radial-gradient(circle at 75% 25%, rgba(132, 204, 22, 0.1) 0%, transparent 60%)",
      overlayColor: "transparent",
      cardBg: "rgba(6, 34, 23, 0.85)",
      cardBlur: "18px",
      cardBorder: "1px solid rgba(132, 204, 22, 0.3)",
      cardRadius: "1.5rem",
      cardShadow: "0 20px 30px -8px rgba(0, 0, 0, 0.75)",
      primary: "#84cc16",
      secondary: "#22c55e",
      accent: "#eab308",
      textMain: "#f0fdf4",
      textMuted: "#a7f3d0",
      sidebarBg: "rgba(3, 20, 13, 0.96)",
      sidebarBorder: "1px solid rgba(132, 204, 22, 0.25)",
      headerBg: "rgba(6, 34, 23, 0.9)",
      fontFamily: "font-sans-modern",
      fontScale: 1.0,
      density: "comfortable"
    }
  }
];

const ThemeManager = {
  activeTemplateId: "premium_midnight_glass",
  activeFilter: "all",
  customOverrides: {},
  previewMode: false,
  previousTemplateId: null,

  init() {
    this.ensureWallpaperElements();
    this.loadSavedTheme();
    this.renderGalleryUI();
    this.renderCustomizerUI();
    console.log("🎨 Theme & Template Gallery initialized.");
  },

  ensureWallpaperElements() {
    if (!document.getElementById("app-theme-wallpaper")) {
      const wp = document.createElement("div");
      wp.id = "app-theme-wallpaper";
      document.body.prepend(wp);
    }
    if (!document.getElementById("app-theme-overlay")) {
      const ov = document.createElement("div");
      ov.id = "app-theme-overlay";
      document.body.prepend(ov);
    }
  },

  loadSavedTheme() {
    try {
      const savedId = localStorage.getItem("agri_active_theme");
      const savedOverrides = localStorage.getItem("agri_theme_overrides");

      if (savedOverrides) {
        this.customOverrides = JSON.parse(savedOverrides);
      }

      if (savedId) {
        this.applyTemplate(savedId, false);
      } else {
        if (!window.AgriTheme) this.applyTemplate("premium_midnight_glass", false);
      }
    } catch (e) {
      console.warn("Could not load saved theme, using default:", e);
      this.applyTemplate("premium_midnight_glass", false);
    }
  },

  getTemplateById(id) {
    // Check built-in templates
    let t = THEME_TEMPLATES.find(tpl => tpl.id === id);
    if (t) return t;

    // Check user-saved custom templates
    try {
      const customs = JSON.parse(localStorage.getItem("agri_custom_themes") || "[]");
      t = customs.find(c => c.id === id);
    } catch (e) {}

    return t || THEME_TEMPLATES[0];
  },

  applyTemplate(templateId, savePref = true) {
    const tpl = this.getTemplateById(templateId);
    if (!tpl) return;

    this.activeTemplateId = templateId;
    this.previewMode = false;
    const tokens = { ...tpl.tokens, ...(this.customOverrides[templateId] || {}) };

    const root = document.documentElement;
    const body = document.body;

    // 1. Backgrounds & Wallpapers
    root.style.setProperty("--theme-bg-color", tokens.bgColor || "#090d14");
    root.style.setProperty("--theme-bg-image", tokens.bgImage || "none");
    root.style.setProperty("--theme-bg-size", tokens.bgSize || "cover");
    root.style.setProperty("--theme-bg-position", tokens.bgPosition || "center center");
    root.style.setProperty("--theme-overlay-color", tokens.overlayColor || "transparent");

    // 2. Cards & Panels
    root.style.setProperty("--theme-card-bg", tokens.cardBg);
    root.style.setProperty("--theme-card-blur", tokens.cardBlur || "16px");
    root.style.setProperty("--theme-card-border", tokens.cardBorder);
    root.style.setProperty("--theme-card-radius", tokens.cardRadius);
    root.style.setProperty("--theme-card-shadow", tokens.cardShadow);

    // 3. Color Accents
    root.style.setProperty("--theme-primary", tokens.primary);
    root.style.setProperty("--theme-secondary", tokens.secondary);
    root.style.setProperty("--theme-accent", tokens.accent);

    // 4. Texts
    root.style.setProperty("--theme-text-main", tokens.textMain);
    root.style.setProperty("--theme-text-muted", tokens.textMuted);

    // 5. Sidebar & Header
    root.style.setProperty("--theme-sidebar-bg", tokens.sidebarBg);
    root.style.setProperty("--theme-sidebar-border", tokens.sidebarBorder);
    root.style.setProperty("--theme-header-bg", tokens.headerBg);

    // 6. Typography
    body.classList.remove("font-sans-modern", "font-mono-tech", "font-serif-editorial", "font-agri-clean");
    if (tokens.fontFamily) body.classList.add(tokens.fontFamily);
    root.style.setProperty("--theme-font-scale", tokens.fontScale || "1.0");

    // 7. Light/Dark Mode flag
    if (tpl.isLight) {
      body.classList.add("template-light-mode");
    } else {
      body.classList.remove("template-light-mode");
    }

    // 8. Density
    body.classList.remove("density-compact", "density-comfortable", "density-spacious");
    body.classList.add(`density-${tokens.density || 'comfortable'}`);

    if (window.AgriTheme && typeof window.AgriTheme.syncFromGalleryTemplate === "function") {
      window.AgriTheme.syncFromGalleryTemplate(tpl, tokens);
    }

    // Persist
    if (savePref) {
      try {
        localStorage.setItem("agri_active_theme", templateId);
        if (window.showToast) window.showToast(`Applied template: "${tpl.name}"`, "success");
      } catch (e) {}
    }

    this.renderGalleryUI();
    this.renderCustomizerUI();
    this.updatePreviewBanner();
  },

  previewTemplate(templateId) {
    if (!this.previewMode) {
      this.previousTemplateId = this.activeTemplateId;
    }
    this.previewMode = true;
    this.applyTemplate(templateId, false);
    this.updatePreviewBanner();
  },

  exitPreview(apply = false) {
    if (apply) {
      this.applyTemplate(this.activeTemplateId, true);
    } else if (this.previousTemplateId) {
      this.applyTemplate(this.previousTemplateId, true);
    }
    this.previewMode = false;
    this.updatePreviewBanner();
  },

  updatePreviewBanner() {
    let banner = document.getElementById("theme-preview-sticky-banner");
    if (this.previewMode) {
      if (!banner) {
        banner = document.createElement("div");
        banner.id = "theme-preview-sticky-banner";
        banner.className = "fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-slate-900/95 border border-emerald-500/60 shadow-2xl backdrop-blur-xl flex items-center gap-4 text-xs font-semibold text-white animate-bounce";
        document.body.appendChild(banner);
      }
      const tpl = this.getTemplateById(this.activeTemplateId);
      banner.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="text-emerald-400 text-base">👁️</span>
          <span>Previewing Template: <strong class="text-emerald-300 font-bold">${tpl ? tpl.name : ''}</strong></span>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="ThemeManager.exitPreview(true)" class="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-black font-bold hover:bg-emerald-400 shadow">
            ✓ Keep & Apply
          </button>
          <button onclick="ThemeManager.exitPreview(false)" class="px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700">
            Cancel Preview
          </button>
        </div>
      `;
      banner.classList.remove("hidden");
    } else if (banner) {
      banner.classList.add("hidden");
    }
  },

  // =========================================================================
  // MINI DASHBOARD SCREEN GENERATOR (FOR BLOGGER-STYLE LIVE MOCKUPS)
  // =========================================================================
  generateMiniDashHTML(tpl) {
    const t = tpl.tokens;
    const isL = tpl.isLight;
    const bg = t.bgImage !== "none" ? t.bgImage : t.bgColor;
    const cardBg = t.cardBg;
    const border = t.cardBorder;
    const prim = t.primary;
    const sec = t.secondary;
    const textCol = t.textMain;

    return `
      <div class="mini-dash-screen" style="background: ${bg}; background-size: cover;">
        <!-- Left Nav Rail -->
        <div class="mini-dash-sidebar" style="background: ${t.sidebarBg}; border-color: ${border}">
          <div class="mini-dash-nav-line" style="background: ${prim}; width: 60%"></div>
          <div class="mini-dash-nav-line" style="background: rgba(255,255,255,0.2)"></div>
          <div class="mini-dash-nav-line" style="background: rgba(255,255,255,0.2)"></div>
          <div class="mini-dash-nav-line" style="background: rgba(255,255,255,0.2)"></div>
        </div>

        <!-- Main Body Mock -->
        <div class="mini-dash-main">
          <!-- Top Hero Ribbon -->
          <div class="mini-dash-banner" style="background: ${cardBg}; border: ${border}">
            <div style="width: 8px; height: 8px; border-radius: 50%; background: ${prim}; margin-right: 4px;"></div>
            <div style="height: 4px; border-radius: 2px; width: 40%; background: ${textCol}; opacity: 0.8"></div>
          </div>

          <!-- 3 Sensor Cards -->
          <div class="mini-dash-cards-grid">
            <div class="mini-dash-metric-card" style="background: ${cardBg}; border: ${border}">
              <div class="mini-dash-pill" style="background: ${prim}"></div>
              <div style="height: 10px; width: 60%; background: ${textCol}; border-radius: 2px; opacity: 0.9; margin: 2px 0;"></div>
              <div class="mini-dash-bar">
                <div class="mini-dash-bar-fill" style="width: 68%; background: ${prim}"></div>
              </div>
            </div>
            <div class="mini-dash-metric-card" style="background: ${cardBg}; border: ${border}">
              <div class="mini-dash-pill" style="background: ${sec}"></div>
              <div style="height: 10px; width: 50%; background: ${textCol}; border-radius: 2px; opacity: 0.9; margin: 2px 0;"></div>
              <div class="mini-dash-bar">
                <div class="mini-dash-bar-fill" style="width: 45%; background: ${sec}"></div>
              </div>
            </div>
            <div class="mini-dash-metric-card" style="background: ${cardBg}; border: ${border}">
              <div class="mini-dash-pill" style="background: ${t.accent}"></div>
              <div style="height: 10px; width: 70%; background: ${textCol}; border-radius: 2px; opacity: 0.9; margin: 2px 0;"></div>
              <div class="mini-dash-bar">
                <div class="mini-dash-bar-fill" style="width: 85%; background: ${t.accent}"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // =========================================================================
  // GALLERY UI RENDERING
  // =========================================================================
  filterGallery(cat) {
    this.activeFilter = cat;
    this.renderGalleryUI();
  },

  renderGalleryUI() {
    const container = document.getElementById("theme-legacy-palette-grid") || document.getElementById("theme-gallery-cards-grid");
    if (!container) return;

    let customThemes = [];
    try {
      customThemes = JSON.parse(localStorage.getItem("agri_custom_themes") || "[]");
    } catch (e) {}

    const allList = [...THEME_TEMPLATES, ...customThemes];
    const filtered = allList.filter(t => {
      if (this.activeFilter === "all") return true;
      if (this.activeFilter === "custom") return t.isCustom;
      return t.category === this.activeFilter;
    });

    container.innerHTML = filtered.map(tpl => {
      const isActive = (tpl.id === this.activeTemplateId);

      return `
        <div class="theme-preview-card p-4 rounded-3xl transition-all duration-300 flex flex-col justify-between space-y-4 border ${
          isActive 
            ? 'ring-2 ring-emerald-400 border-emerald-500 bg-emerald-950/20 shadow-2xl shadow-emerald-500/15' 
            : 'border-slate-800 hover:border-slate-700 bg-slate-900/80'
        }">
          <!-- Top Mini Dashboard Visual Screen -->
          <div class="relative group">
            ${this.generateMiniDashHTML(tpl)}

            ${isActive ? `
              <div class="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-black shadow-lg flex items-center gap-1">
                <span>✓</span> <span>ACTIVE</span>
              </div>
            ` : ''}
          </div>

          <!-- Template Details & Palette -->
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-white tracking-wide truncate">${tpl.name}</h3>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-bold border border-slate-700 text-slate-300 bg-slate-950">
                ${tpl.categoryName || tpl.category}
              </span>
            </div>

            <p class="text-xs text-slate-400 line-clamp-2 leading-relaxed">${tpl.desc}</p>

            <!-- Color Palette Swatches -->
            <div class="flex items-center gap-1.5 pt-1">
              <span class="text-[10px] text-slate-500 mr-1">Palette:</span>
              ${tpl.palette.map(col => `
                <span class="palette-swatch-dot" style="background-color: ${col}" title="${col}"></span>
              `).join("")}
            </div>
          </div>

          <!-- Actions: Preview, Apply, Customize -->
          <div class="pt-2 border-t border-slate-800/80 flex items-center gap-2">
            <button onclick="ThemeManager.previewTemplate('${tpl.id}')" class="flex-1 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all border border-slate-700 flex items-center justify-center gap-1">
              <span>👁️</span> <span>Preview</span>
            </button>
            <button onclick="ThemeManager.applyTemplate('${tpl.id}', true)" class="flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
              isActive 
                ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20' 
                : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
            }">
              ${isActive ? 'Active Theme' : 'Apply Theme'}
            </button>
            <button onclick="ThemeManager.openCustomizer('${tpl.id}')" class="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700" title="Customise this template">
              ⚙️
            </button>
          </div>
        </div>
      `;
    }).join("");

    // Update Counts on Filter Chips
    const countAll = allList.length;
    const countSolid = allList.filter(t => t.category === "solid").length;
    const countGrad = allList.filter(t => t.category === "gradient").length;
    const countGraph = allList.filter(t => t.category === "graphic").length;
    const countPhoto = allList.filter(t => t.category === "photo").length;
    const countDark = allList.filter(t => t.category === "dark").length;
    const countCustom = customThemes.length;

    const setChipText = (id, label) => {
      const el = document.getElementById(id);
      if (el) el.textContent = label;
    };
    setChipText("chip-theme-all", `All (${countAll})`);
    setChipText("chip-theme-solid", `Solid Colour (${countSolid})`);
    setChipText("chip-theme-gradient", `Gradients (${countGrad})`);
    setChipText("chip-theme-graphic", `Graphic Patterns (${countGraph})`);
    setChipText("chip-theme-photo", `Photography (${countPhoto})`);
    setChipText("chip-theme-dark", `Premium Dark (${countDark})`);
    setChipText("chip-theme-custom", `Custom (${countCustom})`);
  },

  // =========================================================================
  // CUSTOMIZER STUDIO & FINE-TUNING CONTROLS
  // =========================================================================
  openCustomizer(templateId) {
    this.activeTemplateId = templateId;
    this.renderCustomizerUI();
    const studio = document.getElementById("theme-customizer-drawer");
    if (studio) {
      studio.scrollIntoView({ behavior: "smooth" });
    }
  },

  renderCustomizerUI() {
    const container = document.getElementById("theme-customizer-dock");
    if (!container) return;

    const tpl = this.getTemplateById(this.activeTemplateId);
    const tokens = { ...tpl.tokens, ...(this.customOverrides[this.activeTemplateId] || {}) };

    container.innerHTML = `
      <div class="space-y-6">
        <!-- Header Info -->
        <div class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <span class="text-xs font-bold text-emerald-400 uppercase tracking-wider">Live Visual Customiser</span>
            <h3 class="text-lg font-bold text-white mt-0.5">Customising: ${tpl.name}</h3>
            <p class="text-xs text-slate-400">Fine-tune colors, glass opacity, wallpaper photography, typography, and card radius in real time.</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="ThemeManager.resetToDefault('${tpl.id}')" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold">
              ↺ Reset to Defaults
            </button>
            <button onclick="ThemeManager.promptSaveCustomTheme()" class="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold shadow">
              💾 Save As New Theme
            </button>
          </div>
        </div>

        <!-- 1. Color Palette Selectors -->
        <div class="space-y-3">
          <h4 class="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <span>🎨</span> Color Palette Tokens
          </h4>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div class="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
              <span class="text-slate-400 text-[11px] block">Primary Accent</span>
              <div class="flex items-center gap-2">
                <input type="color" value="${tokens.primary}" onchange="ThemeManager.setToken('primary', this.value)" class="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0">
                <input type="text" value="${tokens.primary}" onchange="ThemeManager.setToken('primary', this.value)" class="w-full bg-slate-950 px-2 py-1 rounded-lg font-mono text-[11px] text-white border border-slate-800">
              </div>
            </div>

            <div class="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
              <span class="text-slate-400 text-[11px] block">Secondary Accent</span>
              <div class="flex items-center gap-2">
                <input type="color" value="${tokens.secondary}" onchange="ThemeManager.setToken('secondary', this.value)" class="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0">
                <input type="text" value="${tokens.secondary}" onchange="ThemeManager.setToken('secondary', this.value)" class="w-full bg-slate-950 px-2 py-1 rounded-lg font-mono text-[11px] text-white border border-slate-800">
              </div>
            </div>

            <div class="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
              <span class="text-slate-400 text-[11px] block">Warning / Alert Accent</span>
              <div class="flex items-center gap-2">
                <input type="color" value="${tokens.accent}" onchange="ThemeManager.setToken('accent', this.value)" class="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0">
                <input type="text" value="${tokens.accent}" onchange="ThemeManager.setToken('accent', this.value)" class="w-full bg-slate-950 px-2 py-1 rounded-lg font-mono text-[11px] text-white border border-slate-800">
              </div>
            </div>

            <div class="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
              <span class="text-slate-400 text-[11px] block">Base Background Color</span>
              <div class="flex items-center gap-2">
                <input type="color" value="${tokens.bgColor}" onchange="ThemeManager.setToken('bgColor', this.value)" class="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0">
                <input type="text" value="${tokens.bgColor}" onchange="ThemeManager.setToken('bgColor', this.value)" class="w-full bg-slate-950 px-2 py-1 rounded-lg font-mono text-[11px] text-white border border-slate-800">
              </div>
            </div>
          </div>
        </div>

        <!-- 2. Background Photography & Overlay Contrast Controls -->
        <div class="space-y-3 pt-2 border-t border-slate-800">
          <h4 class="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <span>🖼️</span> Background Photography & Dark Overlay
          </h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            
            <!-- Curated Wallpapers & User Upload -->
            <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <span class="text-slate-400 block font-semibold">Choose Wallpaper Background</span>
              <div class="grid grid-cols-3 gap-2">
                <button onclick="ThemeManager.setBackgroundWallpaper('none')" class="p-2 rounded-xl border border-slate-800 text-center hover:border-emerald-500 bg-slate-950">
                  <span class="block text-base">🚫</span>
                  <span class="text-[10px] text-slate-300">No Image</span>
                </button>
                <button onclick="ThemeManager.setBackgroundWallpaper('wheat')" class="p-2 rounded-xl border border-slate-800 text-center hover:border-emerald-500 bg-slate-950">
                  <span class="block text-base">🌾</span>
                  <span class="text-[10px] text-slate-300">Golden Wheat</span>
                </button>
                <button onclick="ThemeManager.setBackgroundWallpaper('greenhouse')" class="p-2 rounded-xl border border-slate-800 text-center hover:border-emerald-500 bg-slate-950">
                  <span class="block text-base">🏛️</span>
                  <span class="text-[10px] text-slate-300">Polyhouse</span>
                </button>
                <button onclick="ThemeManager.setBackgroundWallpaper('soil')" class="p-2 rounded-xl border border-slate-800 text-center hover:border-emerald-500 bg-slate-950">
                  <span class="block text-base">🌱</span>
                  <span class="text-[10px] text-slate-300">Loam Soil</span>
                </button>
                <button onclick="ThemeManager.setBackgroundWallpaper('aerial')" class="p-2 rounded-xl border border-slate-800 text-center hover:border-emerald-500 bg-slate-950">
                  <span class="block text-base">🛰️</span>
                  <span class="text-[10px] text-slate-300">Drone Farm</span>
                </button>
                <button onclick="ThemeManager.setBackgroundWallpaper('grid')" class="p-2 rounded-xl border border-slate-800 text-center hover:border-emerald-500 bg-slate-950">
                  <span class="block text-base">📐</span>
                  <span class="text-[10px] text-slate-300">Technical CAD</span>
                </button>
              </div>

              <!-- Custom User Upload -->
              <div class="pt-2 border-t border-slate-800">
                <label class="block text-[11px] text-slate-400 mb-1 font-semibold">Upload Custom Wallpaper (Local Storage):</label>
                <input type="file" accept="image/*" onchange="ThemeManager.handleCustomFileUpload(event)" class="w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-500/20 file:text-emerald-300 hover:file:bg-emerald-500/30 cursor-pointer">
              </div>
            </div>

            <!-- Overlay & Contrast Slider -->
            <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <span class="text-slate-300 font-semibold">Contrast Dimming Overlay</span>
                  <span id="label-overlay-pct" class="font-mono text-emerald-400 font-bold">75%</span>
                </div>
                <input type="range" min="0" max="95" value="75" oninput="ThemeManager.setOverlayOpacity(this.value)" class="w-full accent-emerald-500 cursor-pointer">
                <p class="text-[10px] text-slate-400 mt-1">Guarantees high-contrast readability of all live sensor readings over photographic backgrounds.</p>
              </div>

              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <span class="text-slate-300 font-semibold">Glass Backdrop Blur</span>
                  <span class="font-mono text-cyan-400 font-bold">16px</span>
                </div>
                <input type="range" min="0" max="30" value="16" oninput="ThemeManager.setToken('cardBlur', this.value + 'px')" class="w-full accent-cyan-400 cursor-pointer">
              </div>
            </div>
          </div>
        </div>

        <!-- 3. Typography, Radius & Card Density -->
        <div class="space-y-3 pt-2 border-t border-slate-800">
          <h4 class="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <span>🖋️</span> Typography, Corners & Layout Density
          </h4>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            
            <!-- Typography -->
            <div class="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <span class="text-slate-400 text-[11px] block font-semibold">Font Family</span>
              <select onchange="ThemeManager.setToken('fontFamily', this.value)" class="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-white text-xs focus:outline-none">
                <option value="font-sans-modern" ${tokens.fontFamily === 'font-sans-modern' ? 'selected' : ''}>Modern Sans (Inter / Apple)</option>
                <option value="font-mono-tech" ${tokens.fontFamily === 'font-mono-tech' ? 'selected' : ''}>Technical Monospace (CAD)</option>
                <option value="font-serif-editorial" ${tokens.fontFamily === 'font-serif-editorial' ? 'selected' : ''}>Editorial Serif (Organic)</option>
                <option value="font-agri-clean" ${tokens.fontFamily === 'font-agri-clean' ? 'selected' : ''}>Agronomic Clean (System)</option>
              </select>
            </div>

            <!-- Border Radius -->
            <div class="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <span class="text-slate-400 text-[11px] block font-semibold">Corner Curvature</span>
              <div class="grid grid-cols-4 gap-1">
                <button onclick="ThemeManager.setToken('cardRadius', '0px')" class="p-1 rounded bg-slate-950 border border-slate-800 hover:border-emerald-500 text-center text-[10px]">Sharp</button>
                <button onclick="ThemeManager.setToken('cardRadius', '0.75rem')" class="p-1 rounded bg-slate-950 border border-slate-800 hover:border-emerald-500 text-center text-[10px]">8px</button>
                <button onclick="ThemeManager.setToken('cardRadius', '1.5rem')" class="p-1 rounded bg-slate-950 border border-slate-800 hover:border-emerald-500 text-center text-[10px]">24px</button>
                <button onclick="ThemeManager.setToken('cardRadius', '2.5rem')" class="p-1 rounded bg-slate-950 border border-slate-800 hover:border-emerald-500 text-center text-[10px]">Pill</button>
              </div>
            </div>

            <!-- Density -->
            <div class="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <span class="text-slate-400 text-[11px] block font-semibold">Card Spacing Density</span>
              <div class="grid grid-cols-3 gap-1">
                <button onclick="ThemeManager.setToken('density', 'compact')" class="p-1 rounded bg-slate-950 border border-slate-800 hover:border-emerald-500 text-center text-[10px]">Compact</button>
                <button onclick="ThemeManager.setToken('density', 'comfortable')" class="p-1 rounded bg-slate-950 border border-slate-800 hover:border-emerald-500 text-center text-[10px]">Normal</button>
                <button onclick="ThemeManager.setToken('density', 'spacious')" class="p-1 rounded bg-slate-950 border border-slate-800 hover:border-emerald-500 text-center text-[10px]">Spacious</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 4. Theme Import / Export -->
        <div class="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div class="flex items-center gap-2">
            <button onclick="ThemeManager.exportThemeJSON()" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5">
              <span>📤</span> <span>Export Theme JSON</span>
            </button>
            <label class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer flex items-center gap-1.5">
              <span>📥</span> <span>Import Theme JSON</span>
              <input type="file" accept=".json" onchange="ThemeManager.importThemeJSON(event)" class="hidden">
            </label>
          </div>
          <span class="text-[11px] text-slate-500">Theme tokens are persisted per device in LocalStorage & IndexedDB.</span>
        </div>
      </div>
    `;
  },

  // Token setter
  setToken(key, value) {
    if (!this.customOverrides[this.activeTemplateId]) {
      this.customOverrides[this.activeTemplateId] = {};
    }
    this.customOverrides[this.activeTemplateId][key] = value;
    try {
      localStorage.setItem("agri_theme_overrides", JSON.stringify(this.customOverrides));
    } catch (e) {}

    this.applyTemplate(this.activeTemplateId, true);
  },

  setOverlayOpacity(pct) {
    const val = parseInt(pct) || 0;
    const label = document.getElementById("label-overlay-pct");
    if (label) label.textContent = `${val}%`;

    const alpha = (val / 100).toFixed(2);
    const overlayCol = `rgba(9, 13, 20, ${alpha})`;
    this.setToken("overlayColor", overlayCol);
  },

  setBackgroundWallpaper(preset) {
    const wallpapers = {
      none: "none",
      wheat: "url('https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=1920&auto=format&fit=crop&q=85')",
      greenhouse: "url('https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=1920&auto=format&fit=crop&q=85')",
      soil: "url('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1920&auto=format&fit=crop&q=85')",
      aerial: "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920&auto=format&fit=crop&q=85')",
      grid: `radial-gradient(rgba(16, 185, 129, 0.15) 1px, transparent 1px), linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)`
    };

    const bg = wallpapers[preset] || "none";
    this.setToken("bgImage", bg);
    if (bg !== "none") {
      this.setToken("overlayColor", "rgba(9, 13, 20, 0.75)");
    }
  },

  handleCustomFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      this.setToken("bgImage", `url('${dataUrl}')`);
      this.setToken("overlayColor", "rgba(9, 13, 20, 0.75)");
      if (window.showToast) window.showToast("Uploaded custom dashboard background image!");
    };
    reader.readAsDataURL(file);
  },

  resetToDefault(templateId) {
    if (confirm("Reset template tokens to original factory default?")) {
      delete this.customOverrides[templateId];
      try {
        localStorage.setItem("agri_theme_overrides", JSON.stringify(this.customOverrides));
      } catch (e) {}
      this.applyTemplate(templateId, true);
    }
  },

  promptSaveCustomTheme() {
    const name = prompt("Enter a unique name for your custom theme:", "My Custom Agro Theme");
    if (!name || !name.trim()) return;

    const tpl = this.getTemplateById(this.activeTemplateId);
    const mergedTokens = { ...tpl.tokens, ...(this.customOverrides[this.activeTemplateId] || {}) };

    const customTheme = {
      id: "custom_theme_" + Date.now(),
      name: name.trim(),
      category: "custom",
      categoryName: "Custom User Theme",
      isCustom: true,
      desc: `User tailored theme based on ${tpl.name}.`,
      palette: [mergedTokens.bgColor, mergedTokens.cardBg, mergedTokens.primary, mergedTokens.secondary, mergedTokens.accent],
      tokens: mergedTokens
    };

    try {
      const customs = JSON.parse(localStorage.getItem("agri_custom_themes") || "[]");
      customs.push(customTheme);
      localStorage.setItem("agri_custom_themes", JSON.stringify(customs));
      this.applyTemplate(customTheme.id, true);
      if (window.showToast) window.showToast(`Saved custom theme "${name}"!`);
    } catch (e) {
      alert("Failed to save custom theme.");
    }
  },

  exportThemeJSON() {
    const tpl = this.getTemplateById(this.activeTemplateId);
    const mergedTokens = { ...tpl.tokens, ...(this.customOverrides[this.activeTemplateId] || {}) };
    const exportData = {
      agriThemeExport: true,
      version: "4.5.0",
      theme: {
        id: tpl.id,
        name: tpl.name,
        category: tpl.category,
        tokens: mergedTokens
      }
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agri-theme-${tpl.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    if (window.showToast) window.showToast("Exported theme definition JSON!");
  },

  importThemeJSON(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data && data.theme && data.theme.tokens) {
          const imported = {
            id: "imported_" + Date.now(),
            name: data.theme.name + " (Imported)",
            category: "custom",
            categoryName: "Imported Theme",
            isCustom: true,
            desc: "Custom imported dashboard theme.",
            palette: [data.theme.tokens.bgColor || "#090d14", data.theme.tokens.cardBg || "#0f172a", data.theme.tokens.primary || "#10b981", data.theme.tokens.secondary || "#06b6d4", data.theme.tokens.accent || "#f59e0b"],
            tokens: data.theme.tokens
          };

          const customs = JSON.parse(localStorage.getItem("agri_custom_themes") || "[]");
          customs.push(imported);
          localStorage.setItem("agri_custom_themes", JSON.stringify(customs));
          this.applyTemplate(imported.id, true);
          if (window.showToast) window.showToast(`Imported and applied theme "${imported.name}"!`);
        } else {
          alert("Invalid theme JSON file format.");
        }
      } catch (err) {
        alert("Failed to parse theme JSON.");
      }
    };
    reader.readAsText(file);
  }
};

window.ThemeManager = ThemeManager;
window.THEME_TEMPLATES = THEME_TEMPLATES;
