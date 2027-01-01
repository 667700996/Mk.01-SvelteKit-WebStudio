/** Calls back whenever the colours of the page change, by the switch or by the system. Returns the way to stop. */
export function onRepaint(repaint: () => void) {
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  scheme.addEventListener("change", repaint);
  const watch = new MutationObserver(repaint);
  watch.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => {
    scheme.removeEventListener("change", repaint);
    watch.disconnect();
  };
}
