const STORAGE_KEY = "corem-theme";
const COLORS = { dark: "#171717", light: "#f7f3eb" };

export function initTheme(onChange) {
  const root = document.documentElement;
  const switches = [...document.querySelectorAll(".theme-switch")];
  const meta = document.querySelector('meta[name="theme-color"]');
  const system = window.matchMedia("(prefers-color-scheme: light)");
  const current = () => (root.dataset.theme === "light" ? "light" : "dark");
  const stored = () => {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  };

  const paint = () => {
    meta?.setAttribute("content", COLORS[current()]);
    switches.forEach((item) => item.setAttribute("aria-checked", String(current() === "dark")));
    onChange(current());
  };

  const apply = (next, persist) => {
    root.classList.add("theme-anim");
    root.dataset.theme = next;
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {}
    }
    paint();
    setTimeout(() => root.classList.remove("theme-anim"), 500);
  };

  switches.forEach((item) => item.addEventListener("click", () => apply(current() === "light" ? "dark" : "light", true)));
  system.addEventListener("change", (event) => {
    if (!stored()) apply(event.matches ? "light" : "dark", false);
  });
  paint();
}
