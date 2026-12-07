/* 株式会社翠 — header menu, reveal on scroll, contact form (demo) */
(() => {
  const body = document.body, burger = document.querySelector(".burger");
  if (burger) burger.addEventListener("click", () => { const on = body.classList.toggle("menu-open"); burger.setAttribute("aria-expanded", on); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && body.classList.contains("menu-open")){ body.classList.remove("menu-open"); burger && burger.setAttribute("aria-expanded", false); } });
  document.querySelectorAll(".gnav a").forEach(a => a.addEventListener("click", () => body.classList.remove("menu-open")));

  const els = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window){
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add("on"); io.unobserve(e.target); } }), {rootMargin:"0px 0px -8% 0px"});
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add("on"));

  /* the form has no server yet: check the required fields and show a note instead of sending */
  const form = document.querySelector("form.form");
  if (form) form.addEventListener("submit", e => {
    e.preventDefault();
    const kinds = form.querySelectorAll('input[name="topic"]:checked').length, kindBox = form.querySelector(".topic-box");
    if (!kinds){ kindBox.setAttribute("aria-invalid", "true"); kindBox.querySelector("input").focus(); return; }
    if (!form.reportValidity()) return;
    const msg = document.querySelector(".form-msg"); msg.classList.add("on"); msg.focus();
  });
})();
