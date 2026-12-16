import { browser } from "$app/environment";

export type ThemePreference = "system" | "light" | "dark";

const THEME_KEY = "mk01-theme";
const HUD_KEY = "mk01-hud";

/** `--bg` per theme, for the browser chrome. Mirrored in src/app.html. */
const THEME_COLOR = { light: "#ffffff", dark: "#0b0b0c" } as const;

/** The two theme-color tags track the OS; a manual choice overrides both. */
function syncThemeColor(preference: ThemePreference) {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const own = meta.media.includes("dark") ? "dark" : "light";
    meta.content = THEME_COLOR[preference === "system" ? own : preference];
  });
}

/**
 * Global, client-only UI state. Mutated exclusively from event handlers in
 * the browser, so sharing the module instance during SSR is safe.
 */
class UiState {
  paletteOpen = $state(false);
  gridVisible = $state(false);
  hudVisible = $state(false);
  theme = $state<ThemePreference>("system");

  constructor() {
    if (!browser) return;
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === "light" || stored === "dark") this.theme = stored;
      this.hudVisible = localStorage.getItem(HUD_KEY) === "1";
    } catch {
      // Storage can be unavailable (private mode, blocked cookies). Fall back to system.
    }
  }

  toggleHud() {
    this.hudVisible = !this.hudVisible;
    try {
      if (this.hudVisible) localStorage.setItem(HUD_KEY, "1");
      else localStorage.removeItem(HUD_KEY);
    } catch {
      // Non-fatal.
    }
  }

  setTheme(preference: ThemePreference) {
    this.theme = preference;
    const root = document.documentElement;
    if (preference === "system") delete root.dataset.theme;
    else root.dataset.theme = preference;
    syncThemeColor(preference);
    try {
      if (preference === "system") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, preference);
    } catch {
      // Non-fatal: the choice still applies for this session.
    }
  }
}

export const ui = new UiState();
