export function scrollToSection(id, smooth = true) {
  if (typeof window === "undefined" || !id) return false;

  if (id === "top") {
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
    window.history.replaceState(null, "", "#top");
    return true;
  }

  const element = document.getElementById(id);
  if (!element) return false;

  const nav = document.querySelector(".sticky-nav");
  const navHeight = nav ? nav.getBoundingClientRect().height : 0;
  const scrollMarginTop = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  const offset = scrollMarginTop || navHeight + 40;
  const targetTop = window.scrollY + element.getBoundingClientRect().top - offset;

  window.scrollTo({
    top: Math.max(0, targetTop),
    behavior: smooth ? "smooth" : "auto",
  });

  window.history.replaceState(null, "", `#${id}`);
  return true;
}
