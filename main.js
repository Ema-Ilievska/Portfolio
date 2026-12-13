const header = document.querySelector(".site-header");

function syncHeaderHeight() {
  document.documentElement.style.setProperty("--header", `${header.offsetHeight}px`);
}

syncHeaderHeight();
window.addEventListener("resize", syncHeaderHeight);

const menuToggle = document.querySelector(".menu-toggle");

function setMenuOpen(open) {
  header.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.querySelector(".menu-label").textContent = open ? "Close menu" : "Menu";
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(!header.classList.contains("menu-open"));
});

document.querySelectorAll("[data-open]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.open);
    if (!target) return;
    setMenuOpen(false);
    target.open = true;
    const top = target.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 8;
    window.scrollTo({ top, behavior: "smooth" });
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});

const dialog = document.querySelector("#lightbox");
const preview = dialog.querySelector("img");
const caption = dialog.querySelector("p");

document.querySelectorAll(".frame").forEach((frame) => {
  const image = frame.querySelector("img");
  frame.setAttribute("aria-label", frame.dataset.caption || image.alt);
  frame.addEventListener("click", () => {
    const image = frame.querySelector("img");
    preview.src = image.currentSrc || image.src;
    preview.alt = image.alt;
    caption.textContent = frame.dataset.caption || image.alt;
    dialog.showModal();
  });
});

dialog.querySelector(".close-lightbox").addEventListener("click", () => dialog.close());

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener("close", () => {
  preview.removeAttribute("src");
});

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  const status = contactForm.querySelector(".form-status");
  const submit = contactForm.querySelector("button[type='submit']");

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    status.classList.remove("error");
    submit.disabled = true;
    const label = submit.textContent;
    submit.textContent = "Sending";

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" },
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        contactForm.reset();
        status.textContent = "Message sent. Thank you.";
      } else {
        const detail = Array.isArray(data.errors)
          ? data.errors.map((item) => item.message).filter(Boolean).join(" ")
          : "";
        status.textContent = detail || data.error || "The message could not be sent. Please try again.";
        status.classList.add("error");
      }
    } catch {
      status.textContent = "The message could not be sent. Please try again.";
      status.classList.add("error");
    } finally {
      submit.disabled = false;
      submit.textContent = label;
    }
  });
}
