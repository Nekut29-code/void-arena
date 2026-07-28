/**
 * VOID Arena — Премиальный игровой клуб
 */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const nav = document.getElementById("nav");
  const navList = document.getElementById("nav-list");
  const navToggle = document.getElementById("nav-toggle");
  const sections = Array.from(
    document.querySelectorAll(".screen[data-section]")
  );
  const navLinks = Array.from(
    document.querySelectorAll(".nav__link[data-section]")
  );

  /* --------------------------------
   * MagicRings background (all sections)
   * -------------------------------- */
  let magicRings = null;
  const magicMount = document.getElementById("magic-rings");

  if (
    magicMount &&
    typeof createMagicRings === "function" &&
    !prefersReducedMotion
  ) {
    magicRings = createMagicRings(magicMount, {
      // VOID brand palette
      color: "#8B5CF6",
      colorTwo: "#06B6D4",
      ringCount: 6,
      speed: 0.9,
      attenuation: 10,
      lineThickness: 2,
      baseRadius: 0.32,
      radiusStep: 0.1,
      scaleRate: 0.1,
      opacity: 0.95,
      blur: 0,
      noiseAmount: 0.08,
      rotation: 0,
      ringGap: 1.5,
      fadeIn: 0.7,
      fadeOut: 0.5,
      followMouse: true,
      mouseInfluence: 0.16,
      hoverScale: 1.06,
      parallax: 0.035,
      clickBurst: false,
    });
  }

  /* --------------------------------
   * Mobile nav
   * -------------------------------- */
  let overlay = document.querySelector(".nav-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = "nav-overlay";
    overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);
  }

  function setNavOpen(open) {
    navList?.classList.toggle("is-open", open);
    nav?.classList.toggle("is-open", open);
    navToggle?.setAttribute("aria-expanded", String(open));
    overlay.classList.toggle("is-visible", open);
    overlay.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  navToggle?.addEventListener("click", () => {
    const open = !navList?.classList.contains("is-open");
    setNavOpen(open);
  });

  overlay.addEventListener("click", () => setNavOpen(false));

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 900) setNavOpen(false);
    });
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) setNavOpen(false);
  });

  /* --------------------------------
   * Reveal on scroll
   * -------------------------------- */
  const revealEls = document.querySelectorAll("[data-reveal]");

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
    );

    revealEls.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 6, 5) * 0.07}s`;
      revealObserver.observe(el);
    });

    document.querySelectorAll("#hero [data-reveal]").forEach((el, i) => {
      setTimeout(() => el.classList.add("is-visible"), 120 + i * 90);
    });
  }

  /* --------------------------------
   * Scroll spy
   * -------------------------------- */
  function setActiveSection(id) {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.section === id);
    });
  }

  const spyObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible[0]) {
        setActiveSection(visible[0].target.dataset.section);
      }
    },
    { threshold: [0.3, 0.5, 0.65], rootMargin: "-12% 0px -12% 0px" }
  );

  sections.forEach((s) => spyObserver.observe(s));

  /* --------------------------------
   * Free scroll — nav anchors only
   * (no section-snap / wheel hijack)
   * -------------------------------- */
  function scrollToSectionEl(target) {
    if (!target) return;
    const headerOffset = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue("--header-h") ||
        "72",
      10
    );
    const top =
      target.getBoundingClientRect().top + window.scrollY - headerOffset + 1;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href")?.slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target || !target.classList.contains("screen")) return;
      e.preventDefault();
      scrollToSectionEl(target);
    });
  });

  /* --------------------------------
   * Stats counters
   * -------------------------------- */
  const counters = document.querySelectorAll("[data-count]");
  const counted = new WeakSet();

  function animateCount(el) {
    if (counted.has(el)) return;
    counted.add(el);

    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || "";
    const duration = prefersReducedMotion ? 0 : 1600;
    const start = performance.now();

    if (duration === 0) {
      el.textContent = target + suffix;
      return;
    }

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(frame);
      else el.textContent = target + suffix;
    }

    requestAnimationFrame(frame);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll("[data-count]").forEach(animateCount);
        if (entry.target.hasAttribute("data-count")) {
          animateCount(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  const statsRoot = document.querySelector(".stats") || document.getElementById("stats");
  if (statsRoot) counterObserver.observe(statsRoot);
  counters.forEach((c) => counterObserver.observe(c));

  // Chart draw-in when stats panel is visible (hero right)
  if (statsRoot) {
    const chartObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            statsRoot.classList.add("is-chart-ready");
            chartObserver.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    chartObserver.observe(statsRoot);

    // Hero is above the fold — kick counters/chart shortly after load
    if (!prefersReducedMotion) {
      setTimeout(() => {
        statsRoot.classList.add("is-chart-ready");
        statsRoot.querySelectorAll("[data-count]").forEach(animateCount);
      }, 450);
    } else {
      statsRoot.classList.add("is-chart-ready");
      statsRoot.querySelectorAll("[data-count]").forEach(animateCount);
    }
  }

  /* --------------------------------
   * Tariff catalog (single source of truth)
   * -------------------------------- */
  const TARIFFS = {
    standard: {
      id: "standard",
      name: "STANDARD",
      slogan: "Базовая боевая станция",
      zone: "Открытый зал",
      image: "./STANDARD.jpg",
      imageAlt: "Зона Standard — открытый зал с игровыми ПК",
      specs: [
        { key: "Видеокарта", val: "RTX 4070" },
        { key: "Процессор", val: "Ryzen 7 7700" },
        { key: "Память", val: "32 ГБ DDR5" },
        { key: "Накопитель", val: "1 ТБ NVMe SSD" },
        { key: "Монитор", val: "27″ 165 Гц Full HD" },
        { key: "Периферия", val: "Механика + геймерская мышь" },
        { key: "Сеть", val: "1 Гбит/с · низкий пинг" },
      ],
      perks: [
        "Full HD для соревновательных игр",
        "Механическая клавиатура и качественная мышь",
        "Доступ в открытые зоны арены",
        "Общая зона отдыха и кулер",
        "Wi‑Fi для телефонов и ноутбуков",
        "Розетки и USB‑зарядка у места",
        "Каталог игр + Steam / Battle.net / Epic / Riot",
        "Поддержка администратора 24/7",
        "Бронирование места заранее",
      ],
      prices: [
        { label: "1 час", value: "180 ₽", note: "Минимальная сессия — 1 час" },
        { label: "Ночной пакет", value: "1 200 ₽", note: "22:00–08:00 · безлимит" },
        { label: "Выходной день", value: "900 ₽", note: "6+ часов со скидкой" },
        { label: "Абонемент 10 визитов", value: "4 500 ₽", note: "~25% выгоды · 1 мес." },
      ],
    },
    vip: {
      id: "vip",
      name: "VIP",
      slogan: "Элитная производительность",
      zone: "VIP-кабина",
      image: "./VIP.jpg",
      imageAlt: "Зона VIP — приватная кабина премиум-класса",
      specs: [
        { key: "Видеокарта", val: "RTX 4080 SUPER" },
        { key: "Процессор", val: "Ryzen 9 7900X" },
        { key: "Память", val: "64 ГБ DDR5" },
        { key: "Накопитель", val: "2 ТБ NVMe SSD" },
        { key: "Монитор", val: "32″ 240 Гц OLED" },
        { key: "Звук", val: "Студийные наушники + DAC" },
        { key: "Периферия", val: "Pro-периферия на выбор" },
        { key: "Сеть", val: "1 Гбит/с · приоритетный канал" },
      ],
      perks: [
        "Приватная кабина с шумоизоляцией",
        "Приоритетная очередь и бронь",
        "Напитки в подарок при сессии от 3 часов",
        "Доступ в общую зону отдыха и бар",
        "Wi‑Fi и зарядка устройств",
        "Полный каталог + все лаунчеры",
        "Персональный вызов администратора",
        "RGB-атмосфера и затемнение кабины",
        "Бронирование заранее онлайн / по звонку",
      ],
      prices: [
        { label: "1 час", value: "280 ₽", note: "Минимальная сессия — 1 час" },
        { label: "Ночной пакет", value: "1 900 ₽", note: "22:00–08:00 · безлимит" },
        { label: "Выходной день", value: "1 400 ₽", note: "6+ часов со скидкой" },
        { label: "Абонемент 10 визитов", value: "7 500 ₽", note: "~25% выгоды · 1 мес." },
      ],
    },
    bootcamp: {
      id: "bootcamp",
      name: "BOOTCAMP",
      slogan: "Про-ячейка для тренировок",
      zone: "Тренировочная",
      image: "./BOOTCAMP.jpg",
      imageAlt: "Зона Bootcamp — комната для командных тренировок",
      specs: [
        { key: "Видеокарта", val: "RTX 4090" },
        { key: "Процессор", val: "i9-14900K" },
        { key: "Память", val: "64 ГБ DDR5" },
        { key: "Накопитель", val: "2 ТБ NVMe SSD" },
        { key: "Монитор", val: "Два 360 Гц 24.5″" },
        { key: "Связь", val: "Team-ready · Discord-станция" },
        { key: "VOD", val: "Станция разбора демо" },
        { key: "Сеть", val: "1 Гбит/с · dedicated" },
      ],
      perks: [
        "Отдельная комната для команды",
        "Готово к сессии с коучем",
        "Станция разбора VOD / демо",
        "Доступ в общую зону отдыха",
        "Wi‑Fi, розетки и зарядка",
        "Все лаунчеры и тренировочные клиенты",
        "Поддержка администратора на сессии",
        "Приоритетное бронирование слотов",
        "Возможность закрытого scrim-режима",
      ],
      prices: [
        { label: "1 час", value: "350 ₽", note: "За место · от 1 часа" },
        { label: "Ночной пакет", value: "2 400 ₽", note: "22:00–08:00 · безлимит" },
        { label: "Выходной день", value: "1 800 ₽", note: "6+ часов со скидкой" },
        { label: "Абонемент команды", value: "9 500 ₽", note: "10 слотов · 1 мес." },
      ],
    },
    "console-base": {
      id: "console-base",
      name: "CONSOLE",
      slogan: "Базовый консольный зал",
      zone: "Базовый зал",
      image: "./CONSOLE.jpg",
      imageAlt: "Зал CONSOLE — базовый консольный зал",
      specs: [
        { key: "Приставки", val: "PS5 · Xbox Series X" },
        { key: "Экран", val: "55″ 4K 120 Гц" },
        { key: "Звук", val: "Саундбар" },
        { key: "Места", val: "До 4 игроков" },
        { key: "Геймпады", val: "Беспроводные · зарядка" },
        { key: "Каталог", val: "Популярные multiplayer-хиты" },
      ],
      perks: [
        "Все популярные игры в каталоге",
        "Беспроводные геймпады",
        "Удобные диваны",
        "Доступ в общую зону отдыха",
        "Wi‑Fi для гостей",
        "Розетки и USB‑зарядка",
        "Поддержка администратора",
        "Бронирование зала заранее",
        "Party-режим для компании",
      ],
      prices: [
        { label: "1 час", value: "220 ₽", note: "Зал целиком · от 1 часа" },
        { label: "Ночной пакет", value: "1 500 ₽", note: "22:00–08:00 · безлимит" },
        { label: "Выходной день", value: "1 100 ₽", note: "6+ часов со скидкой" },
        { label: "Абонемент 10 визитов", value: "5 500 ₽", note: "~25% выгоды · 1 мес." },
      ],
    },
    "console-vip": {
      id: "console-vip",
      name: "CONSOLE VIP",
      slogan: "Приватный зал с бонусами",
      zone: "VIP-зал",
      image: "./CONSOLE%20VIP.jpg",
      imageAlt: "Зал CONSOLE VIP — приватный консольный зал",
      specs: [
        { key: "Приставки", val: "PS5 Pro · Xbox Series X" },
        { key: "Экран", val: "65″ OLED 4K 120 Гц" },
        { key: "Звук", val: "Surround 5.1" },
        { key: "Места", val: "До 6 игроков" },
        { key: "Атмосфера", val: "RGB + затемнение" },
        { key: "Сервис", val: "Быстрый вызов администратора" },
      ],
      perks: [
        "Закрытая комната только для вашей компании",
        "Приоритетный выбор новинок и мультиплеера",
        "Напитки и снэки в подарок",
        "RGB-атмосфера и затемнение под сессию",
        "Быстрый вызов администратора в зал",
        "Доступ в общую зону отдыха и бар",
        "Wi‑Fi и зарядка устройств",
        "Полный консольный каталог",
        "Бронирование заранее с фиксацией слота",
      ],
      prices: [
        { label: "1 час", value: "320 ₽", note: "Зал целиком · от 1 часа" },
        { label: "Ночной пакет", value: "2 200 ₽", note: "22:00–08:00 · безлимит" },
        { label: "Выходной день", value: "1 650 ₽", note: "6+ часов со скидкой" },
        { label: "Абонемент 10 визитов", value: "8 500 ₽", note: "~25% выгоды · 1 мес." },
      ],
    },
    "console-elite": {
      id: "console-elite",
      name: "CONSOLE ELITE",
      slogan: "Максимум комфорта и вайба",
      zone: "Элитный зал",
      image: "./CONSOLE%20ELITE.jpg",
      imageAlt: "Зал CONSOLE ELITE — элитный консольный зал",
      specs: [
        { key: "Приставки", val: "PS5 Pro · Xbox · Switch" },
        { key: "Экран", val: "77″ OLED + second screen" },
        { key: "Звук", val: "Cinema bar + sub" },
        { key: "Места", val: "VIP-ложа до 8" },
        { key: "Комфорт", val: "Массажные кресла / релакс" },
        { key: "Сервис", val: "Персональный хостес" },
      ],
      perks: [
        "Кальян и премиум-меню в зале",
        "Персональный хостес на всю сессию",
        "Массажные кресла / релакс-зона",
        "Холодильник, миксы и лёгкие закуски",
        "Караоке / party-режим по запросу",
        "Отдельный вход и максимальная приватность",
        "Wi‑Fi, зарядка, полный каталог игр",
        "Поддержка администратора 24/7",
        "Приоритетное бронирование Elite-слотов",
      ],
      prices: [
        { label: "1 час", value: "450 ₽", note: "Зал целиком · от 1 часа" },
        { label: "Ночной пакет", value: "3 200 ₽", note: "22:00–08:00 · безлимит" },
        { label: "Выходной день", value: "2 400 ₽", note: "6+ часов со скидкой" },
        { label: "Абонемент 10 визитов", value: "12 000 ₽", note: "~25% выгоды · 1 мес." },
      ],
    },
  };

  /* --------------------------------
   * Tariff detail modal
   * -------------------------------- */
  const tariffModal = document.getElementById("tariff-modal");
  const tariffModalBody = document.getElementById("tariff-modal-body");
  let lastTariffFocus = null;
  let tariffOpen = false;

  function formatTariffHtml(tariff) {
    const specs = tariff.specs
      .map(
        (s) => `
        <div class="tariff-modal__spec">
          <span class="tariff-modal__spec-key">${s.key}</span>
          <span class="tariff-modal__spec-val">${s.val}</span>
        </div>`
      )
      .join("");

    const perks = tariff.perks
      .map((p) => `<li>${p}</li>`)
      .join("");

    const prices = tariff.prices
      .map(
        (p) => `
        <article class="tariff-modal__price">
          <span class="tariff-modal__price-label">${p.label}</span>
          <span class="tariff-modal__price-value">${p.value}</span>
          <span class="tariff-modal__price-note">${p.note}</span>
        </article>`
      )
      .join("");

    return `
      <div class="tariff-modal__hero">
        <img
          class="tariff-modal__img"
          src="${tariff.image}"
          alt="${tariff.imageAlt}"
          width="920"
          height="518"
          decoding="async"
        />
        <div class="tariff-modal__hero-fade" aria-hidden="true"></div>
        <div class="tariff-modal__hero-meta">
          <span class="tariff-modal__zone">${tariff.zone}</span>
          <h2 class="tariff-modal__title" id="tariff-modal-title">${tariff.name}</h2>
          <p class="tariff-modal__slogan">${tariff.slogan}</p>
        </div>
      </div>
      <div class="tariff-modal__content">
        <div class="tariff-modal__grid">
          <div class="tariff-modal__block">
            <span class="tariff-modal__eyebrow">Характеристики</span>
            <div class="tariff-modal__specs">${specs}</div>
          </div>
          <div class="tariff-modal__block">
            <span class="tariff-modal__eyebrow">Что входит</span>
            <ul class="tariff-modal__perks">${perks}</ul>
          </div>
          <div class="tariff-modal__block tariff-modal__block--full">
            <span class="tariff-modal__eyebrow">Цены</span>
            <div class="tariff-modal__prices">${prices}</div>
          </div>
        </div>
        <div class="tariff-modal__actions">
          <button type="button" class="tariff-modal__book" data-tariff-book="${tariff.id}">
            Забронировать этот тариф
          </button>
          <button type="button" class="tariff-modal__dismiss" data-tariff-close>
            Закрыть
          </button>
        </div>
      </div>
    `;
  }

  function openTariffModal(id) {
    const tariff = TARIFFS[id];
    if (!tariff || !tariffModal || !tariffModalBody) return;

    lastTariffFocus = document.activeElement;
    tariffModalBody.innerHTML = formatTariffHtml(tariff);
    tariffModal.hidden = false;
    tariffModal.setAttribute("aria-hidden", "false");
    // force reflow for transition
    void tariffModal.offsetWidth;
    tariffModal.classList.add("is-open");
    document.body.classList.add("tariff-modal-open");
    tariffOpen = true;

    const closeBtn = tariffModal.querySelector(".tariff-modal__close");
    closeBtn?.focus({ preventScroll: true });
  }

  function closeTariffModal() {
    if (!tariffModal || !tariffOpen) return;
    tariffOpen = false;
    tariffModal.classList.remove("is-open");
    document.body.classList.remove("tariff-modal-open");
    tariffModal.setAttribute("aria-hidden", "true");

    const finish = () => {
      if (tariffOpen) return;
      tariffModal.hidden = true;
      if (tariffModalBody) tariffModalBody.innerHTML = "";
      if (lastTariffFocus && typeof lastTariffFocus.focus === "function") {
        lastTariffFocus.focus({ preventScroll: true });
      }
    };

    if (prefersReducedMotion) finish();
    else setTimeout(finish, 380);
  }

  function bookTariff(id) {
    const tariff = TARIFFS[id];
    if (!tariff) return;

    closeTariffModal();

    const message = document.getElementById("contact-message");
    if (message) {
      const hourPrice = tariff.prices[0]?.value || "";
      message.value =
        `Хочу забронировать тариф «${tariff.name}»` +
        (hourPrice ? ` (от ${hourPrice}/час)` : "") +
        `. Удобное время: `;
      message.dispatchEvent(new Event("input", { bubbles: true }));
    }

    // wait for modal close animation, then scroll
    const delay = prefersReducedMotion ? 0 : 200;
    setTimeout(() => {
      const contact = document.getElementById("contact");
      scrollToSectionEl(contact);
      setTimeout(() => {
        message?.focus({ preventScroll: true });
      }, prefersReducedMotion ? 0 : 450);
    }, delay);
  }

  document.querySelectorAll(".station[data-station]").forEach((card) => {
    const open = () => {
      const id = card.dataset.station;
      if (id && TARIFFS[id]) openTariffModal(id);
    };

    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });

  tariffModal?.addEventListener("click", (e) => {
    const t = /** @type {HTMLElement} */ (e.target);
    if (t.closest("[data-tariff-close]")) {
      closeTariffModal();
      return;
    }
    const bookBtn = t.closest("[data-tariff-book]");
    if (bookBtn) {
      bookTariff(bookBtn.getAttribute("data-tariff-book") || "");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && tariffOpen) {
      e.preventDefault();
      closeTariffModal();
    }
  });

  /* --------------------------------
   * Contact form
   * -------------------------------- */
  const contactForm = document.getElementById("contact-form");
  const contactStatus = document.getElementById("contact-status");

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    const message = /** @type {HTMLTextAreaElement} */ (
      document.getElementById("contact-message")
    )?.value.trim();

    if (!contactStatus) return;

    contactStatus.hidden = false;
    contactStatus.classList.remove("is-ok", "is-error");

    if (!message) {
      contactStatus.textContent = "Введите тестовый текст.";
      contactStatus.classList.add("is-error");
      return;
    }

    // Демонстрация работает только локально: данные не отправляются и не сохраняются.
    contactStatus.textContent =
      "Демонстрация завершена. Текст не был отправлен или сохранён.";
    contactStatus.classList.add("is-ok");
    contactForm.reset();
  });

  /* --------------------------------
   * Soft ambient pulse (doesn't compete with rings)
   * -------------------------------- */
  const bgPulse = document.querySelector(".bg-pulse");
  if (bgPulse && !prefersReducedMotion) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const max =
            document.documentElement.scrollHeight - window.innerHeight;
          const p = max > 0 ? window.scrollY / max : 0;
          bgPulse.style.opacity = String(0.35 + p * 0.25);
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* --------------------------------
   * Boot
   * -------------------------------- */
  setActiveSection("hero");
})();
