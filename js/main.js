/**
 * TechNova Hardware — Navegación responsive accesible
 */
document.addEventListener("DOMContentLoaded", () => {
  const toggleBtn = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("menu-principal");

  if (!toggleBtn || !navMenu) return;

  const setMenuState = (open) => {
    navMenu.classList.toggle("is-open", open);
    toggleBtn.setAttribute("aria-expanded", String(open));
    toggleBtn.setAttribute("aria-label", open ? "Cerrar menú de navegación" : "Abrir menú de navegación");
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = navMenu.classList.contains("is-open");
    setMenuState(!isOpen);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
      setMenuState(false);
      toggleBtn.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      navMenu.classList.contains("is-open") &&
      !navMenu.contains(event.target) &&
      !toggleBtn.contains(event.target)
    ) {
      setMenuState(false);
    }
  });
});
