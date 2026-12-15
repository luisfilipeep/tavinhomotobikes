import { relogioPortoAlegre, statusHorario } from "./horario.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function iniciarWhatsapp() {
  const numero = String(globalThis.WHATSAPP_NUMERO || "").replace(/\D/g, "");
  if (!numero) return;
  const texto = encodeURIComponent(
    globalThis.WHATSAPP_MENSAGEM ||
      "Olá! Vim pelo site da Tavinho Motobikes e gostaria de falar com a oficina.",
  );
  const href = `https://wa.me/${numero}?text=${texto}`;
  for (const el of $$("[data-whatsapp]")) {
    el.href = href;
    el.target = "_blank";
    el.rel = "noopener noreferrer";
    el.hidden = false;
  }
}

function iniciarHorario() {
  const rel = relogioPortoAlegre(new Date());
  if (rel.dia == null || Number.isNaN(rel.minutos)) return;
  const estado = statusHorario(rel.dia, rel.minutos);

  for (const el of $$("[data-status]")) {
    el.hidden = false;
    el.classList.toggle("is-open", estado.aberto);
    el.classList.toggle("is-closed", !estado.aberto);
    const texto = $("[data-status-text]", el);
    if (texto) texto.textContent = estado.texto;
  }

  for (const item of $$("[data-dias]")) {
    const dias = (item.dataset.dias || "")
      .split(",")
      .map((n) => Number(n.trim()));
    const hoje = dias.includes(rel.dia);
    item.classList.toggle("is-hoje", hoje);
    if (hoje) item.setAttribute("aria-current", "date");
    else item.removeAttribute("aria-current");
  }
}

function iniciarRevelar() {
  const blocos = $$(".rvp");
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduzir || !("IntersectionObserver" in window)) {
    for (const bloco of blocos) bloco.classList.add("in");
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    },
    { threshold: 0, rootMargin: "0px 0px -8% 0px" },
  );
  for (const bloco of blocos) io.observe(bloco);
  setTimeout(() => {
    for (const bloco of blocos) {
      if (bloco.getBoundingClientRect().top < innerHeight * 0.92) bloco.classList.add("in");
    }
  }, 150);
}

function iniciarGaleria() {
  const shots = $$(".shot");
  const dialog = $("#lightbox");
  if (!dialog || shots.length === 0) return;

  const img = $("#lightbox-img");
  const cap = $("#lightbox-cap");
  const count = $("#lightbox-count");
  const live = $("#lightbox-live");
  const panel = $(".lightbox__panel");
  let index = 0;
  let ultimo = null;

  function mostrar(i) {
    index = (i + shots.length) % shots.length;
    const origem = $("img", shots[index]);
    const alt = origem?.alt || "";
    img.src = origem?.currentSrc || origem?.src || "";
    img.alt = alt;
    cap.textContent = alt;
    count.textContent = `${index + 1} / ${shots.length}`;
    live.textContent = `Foto ${index + 1} de ${shots.length}. ${alt}`;
  }

  shots.forEach((shot, i) => {
    shot.addEventListener("click", () => {
      ultimo = shot;
      mostrar(i);
      if (!dialog.open) dialog.showModal();
      $("[data-close]", dialog)?.focus();
    });
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  panel?.addEventListener("click", (event) => event.stopPropagation());
  $("[data-close]", dialog)?.addEventListener("click", () => dialog.close());
  $("[data-prev]", dialog)?.addEventListener("click", () => mostrar(index - 1));
  $("[data-next]", dialog)?.addEventListener("click", () => mostrar(index + 1));

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      mostrar(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      mostrar(index + 1);
    }
  });

  dialog.addEventListener("close", () => {
    img.removeAttribute("src");
    img.alt = "";
    ultimo?.focus();
  });

  let toque = null;
  panel?.addEventListener(
    "touchstart",
    (event) => {
      toque = event.changedTouches[0].clientX;
    },
    { passive: true },
  );
  panel?.addEventListener(
    "touchend",
    (event) => {
      if (toque == null) return;
      const dx = event.changedTouches[0].clientX - toque;
      if (Math.abs(dx) > 48) mostrar(dx > 0 ? index - 1 : index + 1);
      toque = null;
    },
    { passive: true },
  );
}

function iniciarNavAtual() {
  const links = $$(".topo a[href^='#']");
  const pares = [];
  for (const link of links) {
    const secao = document.getElementById(link.getAttribute("href").slice(1));
    if (secao) pares.push([secao, link]);
  }
  if (pares.length === 0 || !("IntersectionObserver" in window)) return;

  const obs = new IntersectionObserver(
    (entries) => {
      const visivel = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visivel) return;
      for (const link of links) link.removeAttribute("aria-current");
      for (const [secao, link] of pares) {
        if (secao === visivel.target) link.setAttribute("aria-current", "true");
      }
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: [0.15, 0.4] },
  );
  for (const [secao] of pares) obs.observe(secao);
}

iniciarWhatsapp();
iniciarHorario();
iniciarRevelar();
iniciarGaleria();
iniciarNavAtual();
