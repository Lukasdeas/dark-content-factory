/* ============================================================
   Dark Content Factory — interações da landing page
   ============================================================ */
(function () {
  "use strict";

  const cfg = window.DCF_CONFIG || {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* ---------- Analytics (GA4 / Meta Pixel / GTM) ---------- */
  function track(name, params) {
    const data = params || {};
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name }, data));
    if (typeof window.gtag === "function") window.gtag("event", name, data);
    if (typeof window.fbq === "function") window.fbq("trackCustom", name, data);
  }

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 3400);
  }

  /* ---------- Checkout ---------- */
  const checkoutUrl = String(cfg.checkoutUrl || "").trim();
  $$("[data-checkout]").forEach((link) => {
    if (checkoutUrl) {
      link.href = checkoutUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      link.href = "#oferta";
    }

    link.addEventListener("click", (event) => {
      const section = link.closest("section");
      track("click_cta", { location: section ? section.id : "nav" });
      if (!checkoutUrl && link.closest("#oferta")) {
        event.preventDefault();
        toast("Checkout será ativado na publicação. Configure em config.js.");
      }
    });
  });

  /* ---------- Links legais ---------- */
  $$("[data-legal]").forEach((link) => {
    const key = link.dataset.legal;
    const url = cfg.legalLinks && cfg.legalLinks[key];
    if (url) {
      link.href = url;
      if (/^https?:/i.test(url)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
    } else {
      link.href = "#";
      link.addEventListener("click", (event) => {
        event.preventDefault();
        toast("Documento será publicado em breve.");
      });
    }
  });

  /* ---------- Nav ---------- */
  const nav = $("#nav");
  const navToggle = $("#nav-toggle");
  const navLinks = $("#nav-links");

  function setMenu(open) {
    if (!navLinks || !navToggle) return;
    navLinks.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    const use = navToggle.querySelector("use");
    if (use) use.setAttribute("href", open ? "#i-close" : "#i-menu");
  }

  if (navToggle) {
    navToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("is-open")));
  }
  if (navLinks) {
    navLinks.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) setMenu(false);
  });
  if (nav) {
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealItems = $$("[data-reveal]");
  revealItems.forEach((el) => {
    const siblings = Array.from(el.parentElement ? el.parentElement.children : []).filter((c) =>
      c.hasAttribute("data-reveal")
    );
    const index = siblings.indexOf(el);
    if (index > 0) el.style.transitionDelay = Math.min(index * 80, 320) + "ms";
  });

  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Contadores ---------- */
  const counters = $$("[data-count]");
  function animateCounter(el) {
    const target = Number(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    if (!Number.isFinite(target)) return;
    if (reduced) {
      el.textContent = prefix + target;
      return;
    }
    const duration = 1100;
    const start = performance.now();
    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = prefix + Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    const counterIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          counterIO.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => counterIO.observe(el));
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- Tabs do showcase ---------- */
  const tabs = $$('[role="tab"]');
  const panels = $$('[role="tabpanel"]');

  function activateTab(tab) {
    if (!tab) return;
    const targetId = tab.getAttribute("aria-controls");
    const target = document.getElementById(targetId);
    if (!target) return;

    tabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
      t.tabIndex = active ? 0 : -1;
    });

    panels.forEach((panel) => {
      const active = panel === target;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });

    track("view_showcase", { tab: tab.textContent.trim() });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      let next = null;
      if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (event.key === "Home") next = tabs[0];
      if (event.key === "End") next = tabs[tabs.length - 1];
      if (!next) return;
      event.preventDefault();
      next.focus();
      activateTab(next);
    });
  });

  /* ---------- Terminal com efeito de digitação ---------- */
  const PROMPT_01 =
    "Você é meu técnico de instalação da Dark Content Factory. Execute tudo por mim: detecte o sistema, instale Python, Node e ffmpeg, crie o .env, suba a API e a interface e valide a saúde. Não invente chaves e não imprima segredos.";

  const terminal = $("#terminal");
  const typeLine = $("#type-line");
  const caret = $("#caret");
  const output = $("#terminal-output");
  const terminalStatus = $("#terminal-status");
  const copyBtn = $("#copy-prompt");
  let terminalStarted = false;

  function showTerminalOutput() {
    if (!output) return;
    const lines = [
      "✓ Sistema detectado: Linux x86_64",
      "✓ Python 3.13 · Node 22 · ffmpeg",
      "✓ Dependências instaladas",
      "✓ .env criado a partir do .env.example",
      "✓ API + interface no ar"
    ];
    let index = 0;
    function nextLine() {
      if (index >= lines.length) {
        if (terminalStatus) terminalStatus.hidden = false;
        return;
      }
      const line = document.createElement("span");
      line.className = "t-ok";
      line.textContent = lines[index];
      output.appendChild(document.createElement("br"));
      output.appendChild(line);
      index += 1;
      setTimeout(nextLine, reduced ? 0 : 280);
    }
    setTimeout(nextLine, reduced ? 0 : 320);
  }

  function startTerminal() {
    if (terminalStarted || !terminal || !typeLine) return;
    terminalStarted = true;

    if (reduced) {
      typeLine.textContent = PROMPT_01;
      if (caret) caret.style.display = "none";
      showTerminalOutput();
      return;
    }

    let index = 0;
    function type() {
      typeLine.textContent = PROMPT_01.slice(0, index);
      index += 1;
      if (index <= PROMPT_01.length) {
        setTimeout(type, 12 + Math.random() * 16);
      } else if (caret) {
        caret.style.display = "none";
        showTerminalOutput();
      }
    }
    type();
  }

  if (terminal && "IntersectionObserver" in window) {
    const terminalIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          startTerminal();
          terminalIO.disconnect();
        });
      },
      { threshold: 0.35 }
    );
    terminalIO.observe(terminal);
  } else {
    startTerminal();
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const text = PROMPT_01;
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (error) {
          copied = false;
        }
      }

      if (!copied) {
        try {
          const area = document.createElement("textarea");
          area.value = text;
          area.setAttribute("readonly", "");
          area.style.position = "fixed";
          area.style.top = "-1000px";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          copied = document.execCommand("copy");
          area.remove();
        } catch (error) {
          copied = false;
        }
      }

      if (copied) {
        toast("Prompt 01 copiado. Cole no seu agente.");
        track("copy_prompt");
      } else {
        toast("Selecione o prompt e copie manualmente (Ctrl/Cmd + C).");
      }
    });
  }

  /* ---------- FAQ: fecha os outros ao abrir ---------- */
  const faqItems = $$(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
      const question = item.querySelector("summary");
      track("open_faq", { question: question ? question.textContent.trim() : "" });
    });
  });

  /* ---------- Tilt do mockup do hero ---------- */
  const heroVisual = $("#hero-visual");
  const appWindow = heroVisual ? $(".app-window", heroVisual) : null;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  if (heroVisual && appWindow && finePointer && !reduced) {
    heroVisual.addEventListener("pointermove", (event) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      appWindow.style.transform =
        "rotateY(" + (x * 8 - 6) + "deg) rotateX(" + (-y * 7 + 1) + "deg)";
    });
    heroVisual.addEventListener("pointerleave", () => {
      appWindow.style.transform = "";
    });
  }

  /* ---------- Vídeo do hero ---------- */
  const heroVideo = $(".hero-video");
  if (heroVideo) {
    const saveData = navigator.connection && navigator.connection.saveData;
    if (reduced || saveData) {
      heroVideo.remove();
    } else {
      const playPromise = heroVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    }
  }

  /* ---------- Ano do rodapé ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
