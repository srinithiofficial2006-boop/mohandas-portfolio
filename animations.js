// animations.js: extra effects. Add this AFTER script.js, before </body>
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Back to top button
  const top = document.createElement("button");
  top.id = "toTop";
  top.type = "button";
  top.setAttribute("aria-label", "Back to top");
  top.textContent = "↑";
  document.body.append(top);
  top.addEventListener("click", () => scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }));
  addEventListener("scroll", () => top.classList.toggle("show", scrollY > 500), { passive: true });

  // Photo 3D tilt (only on pages that have the photo, only with a mouse)
  const photo = document.querySelector(".visual .photo");
  if (photo && !calm && matchMedia("(hover: hover)").matches) {
    const area = photo.parentElement;
    area.addEventListener("mousemove", e => {
      const box = photo.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      photo.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
    });
    area.addEventListener("mouseleave", () => { photo.style.transform = ""; });
  }
})();
