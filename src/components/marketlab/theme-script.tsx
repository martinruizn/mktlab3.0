import Script from "next/script";

const themeScript = `(function () {
  var storageKey = "theme";
  var root = document.documentElement;
  var stored = null;
  try {
    stored = localStorage.getItem(storageKey);
  } catch (e) {}
  var theme =
    stored === "light" || stored === "dark"
      ? stored
      : window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
})();`;

export function ThemeScript() {
  return (
    <Script id="theme-script" strategy="beforeInteractive">
      {themeScript}
    </Script>
  );
}
