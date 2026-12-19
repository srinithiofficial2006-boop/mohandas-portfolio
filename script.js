const EMAIL = "mohandasvellaisamy25@gmail.com";
const menu = document.getElementById("menu");
const nav = document.getElementById("nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
if (menu && nav) {
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", e => { if (e.target.tagName === "A") setMenu(false); });
}

// Highlight current page in nav
if (nav) {
  const current = location.pathname.split("/").pop() || "index.html";
  nav.querySelectorAll("a:not(.btn)").forEach(a => {
    const href = a.getAttribute("href");
    a.classList.toggle("active", href === current);
  });
}

// GitHub links: URL podura varaikkum click panna onnum aagadhu
document.querySelectorAll("[data-github]").forEach(a =>
  a.addEventListener("click", e => { if (a.getAttribute("href") === "#") e.preventDefault(); }));

// Scroll animation
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const reveal = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("show"); reveal.unobserve(e.target); }
  }), { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach(el => reveal.observe(el));
}

// Contact form validation. Opens the visitor's email app with the message filled in.
const form = document.getElementById("form");
if (form) {
  form.addEventListener("submit", e => {
    e.preventDefault();
    let valid = true;
    form.querySelectorAll("input, textarea").forEach(field => {
      const value = field.value.trim();
      let error = "";
      if (!value) error = "This field is required.";
      else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = "Enter a valid email address.";
      field.nextElementSibling.textContent = error;
      if (error) valid = false;
    });
    const status = document.getElementById("status");
    status.textContent = "";
    if (!valid) return;
    const { name, email, subject, message } = Object.fromEntries(new FormData(form));
    const body = `${message}\n\nFrom: ${name} (${email})`;
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, "_blank", "noopener");
    status.textContent = "Gmail should open in a new tab now. Press Send there to deliver the message.";
  });
}

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scroll progress bar
const progress = document.getElementById("progress");
if (progress) {
  addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
  }, { passive: true });
}

// Card glow follows the mouse
document.querySelectorAll(".card").forEach(card => card.addEventListener("mousemove", e => {
  const box = card.getBoundingClientRect();
  card.style.setProperty("--x", e.clientX - box.left + "px");
  card.style.setProperty("--y", e.clientY - box.top + "px");
}));

// Typing effect
const typed = document.getElementById("typed");
if (!calm && typed) {
  const words = ["Selenium WebDriver", "Playwright", "API Testing with Postman"];
  let word = 0, length = words[0].length, deleting = true;
  (function type() {
    typed.textContent = words[word].slice(0, length);
    let delay = deleting ? 40 : 90;
    if (deleting && length === 0) { deleting = false; word = (word + 1) % words.length; }
    else if (!deleting && length === words[word].length) { deleting = true; delay = 1600; }
    else length += deleting ? -1 : 1;
    setTimeout(type, delay);
  })();
}

// Scroll down at bottom / up at top to navigate between pages
const pages = [
  { href: "index.html", label: "Home" },
  { href: "about.html", label: "About" },
  { href: "skills.html", label: "Skills" },
  { href: "projects.html", label: "Projects" },
  { href: "internship.html", label: "Internship" },
  { href: "education.html", label: "Education" },
  { href: "contact.html", label: "Contact" }
];
const currentFile = location.pathname.split("/").pop() || "index.html";
const pageIdx = pages.findIndex(p => p.href === currentFile);
const prevPage = pageIdx > 0 ? pages[pageIdx - 1] : null;
const nextPage = pageIdx >= 0 && pageIdx < pages.length - 1 ? pages[pageIdx + 1] : null;

if (prevPage || nextPage) {
  const footer = document.querySelector("footer");
  if (footer && nextPage) {
    const hint = document.createElement("p");
    hint.className = "next-hint";
    hint.innerHTML = `Scroll down for <a href="${nextPage.href}">${nextPage.label} ↓</a>`;
    footer.prepend(hint);
  }

  const loadedAt = Date.now();
  let lastNonTopScroll = 0;
  let lastNonBottomScroll = 0;
  let navigating = false;
  addEventListener("pageshow", () => {
    navigating = false;
    document.body.style.opacity = "";
  });
  const atTop = () => window.scrollY <= 4;
  const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  const goTo = href => {
    if (!href || navigating) return;
    navigating = true;
    if (calm) { location.href = href; return; }
    document.body.style.transition = "opacity .2s";
    document.body.style.opacity = "0";
    setTimeout(() => { location.href = href; }, 180);
  };

  addEventListener("scroll", () => {
    if (!atTop()) lastNonTopScroll = Date.now();
    if (!atBottom()) lastNonBottomScroll = Date.now();
  }, { passive: true });

  addEventListener("wheel", e => {
    if (Date.now() - loadedAt < 400) return;
    if (e.deltaY > 0 && nextPage && atBottom() && Date.now() - lastNonBottomScroll >= 350) {
      goTo(nextPage.href);
    } else if (e.deltaY < 0 && prevPage && atTop() && Date.now() - lastNonTopScroll >= 350) {
      goTo(prevPage.href);
    }
  }, { passive: true });

  let touchStartY = 0;
  let touchStartedAtTop = false;
  let touchStartedAtBottom = false;
  addEventListener("touchstart", e => {
    touchStartY = e.touches[0].clientY;
    touchStartedAtTop = atTop();
    touchStartedAtBottom = atBottom();
  }, { passive: true });
  addEventListener("touchend", e => {
    if (Date.now() - loadedAt < 400) return;
    const delta = touchStartY - e.changedTouches[0].clientY;
    if (delta > 50 && nextPage && touchStartedAtBottom && atBottom()) goTo(nextPage.href);
    else if (delta < -50 && prevPage && touchStartedAtTop && atTop()) goTo(prevPage.href);
  }, { passive: true });

  addEventListener("keydown", e => {
    if (e.target.matches("input, textarea, select") || Date.now() - loadedAt < 400) return;
    const isDown = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
    const isUp = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
    if (isDown && nextPage && atBottom() && Date.now() - lastNonBottomScroll >= 350) goTo(nextPage.href);
    else if (isUp && prevPage && atTop() && Date.now() - lastNonTopScroll >= 350) goTo(prevPage.href);
  });
}
