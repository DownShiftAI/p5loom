// Applies the reader's saved light or dark choice before the page is painted, so it never flashes the other one.
// Loaded in the head, not as a module, because modules wait for the page.
try {
  const saved = localStorage.getItem("p5loom-theme");
  if (saved === "light" || saved === "dark") document.documentElement.setAttribute("data-theme", saved);
} catch {
  /* private windows and blocked storage: the system setting decides */
}
