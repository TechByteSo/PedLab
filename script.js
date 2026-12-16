(function () {
  "use strict";

  var header = document.getElementById("header");
  var drawer = document.getElementById("header-drawer");
  var drawerContent = drawer ? drawer.querySelector(".header__drawer-content") : null;
  var toggle = header ? header.querySelector(".header__toggle") : null;
  var overlay = header ? header.querySelector(".header__overlay") : null;
  var mobileQuery = window.matchMedia("(max-width: 767px)");
  var drawerFocusableItems = drawer ? drawer.querySelectorAll("a, button") : [];
  var themeSwitcher = header ? header.querySelector(".theme-switcher") : null;
  var menuBackground = [];
  var themeButtons = document.querySelectorAll("[data-theme-button]");
  var themeLabel = document.querySelector("[data-theme-label]");
  var themeLead = document.querySelector("[data-theme-lead]");
  var themePosterEyebrow = document.querySelector("[data-theme-poster-eyebrow]");
  var themePosterText = document.querySelector("[data-theme-poster-text]");
  var metaThemeColor = document.querySelector('meta[name="theme-color"]');

  function syncHeaderHeight() {
    if (header) {
      var shell = header.querySelector(".header__shell");
      var start = header.querySelector(".header__bar-start");
      var end = header.querySelector(".header__bar-end");
      var hooks = header.querySelectorAll(".header__hook");
      var widestHook = 0;
      hooks.forEach(function (hook) {
        widestHook = Math.max(widestHook, hook.getBoundingClientRect().width);
      });
      var available = shell && start && end
        ? shell.clientWidth - start.getBoundingClientRect().width - end.getBoundingClientRect().width
        : Infinity;
      header.classList.toggle("header--stacked", !mobileQuery.matches && available < widestHook + 16);
      var height = header.getBoundingClientRect().height;
      var isStatic = !mobileQuery.matches && height > window.innerHeight / 2;
      header.classList.toggle("header--static", isStatic);
      document.documentElement.style.setProperty("--header-height", (isStatic ? 0 : height) + "px");
    }
  }

  syncHeaderHeight();
  if (header && "ResizeObserver" in window) {
    new ResizeObserver(syncHeaderHeight).observe(header);
  }
  window.addEventListener("resize", syncHeaderHeight);

  var themes = {
    "ink-violet-light": {
      color: "#ffffff",
      label: "Светлая тема — Светлая фиолетовая",
      lead:
        "Белый фон, чернильная структура, фиолетовые кнопки и мягкое свечение блоков для спокойной подготовки к ОГЭ и ЕГЭ.",
      posterEyebrow: "Violet light",
      posterText: "Диагностика, маршрут, преподаватель и регулярные пробники в одном учебном пространстве."
    },
    "ink-violet-dark": {
      color: "#111018",
      label: "Тёмная тема — Фиолетовая тушь",
      lead:
        "Графитово-фиолетовая база, светлая типографика и мягкое фиолетовое свечение для вечерней подготовки к экзаменам.",
      posterEyebrow: "Violet dark",
      posterText: "Ночной чернильный кабинет: фокус, пробники, разбор ошибок и спокойный темп без визуального шума."
    }
  };

  function setText(node, value) {
    if (node) node.textContent = value;
  }

  function setTheme(themeName) {
    var theme = themes[themeName] ? themeName : "ink-violet-light";
    var config = themes[theme];

    document.body.setAttribute("data-theme", theme);
    setText(themeLabel, config.label);
    setText(themeLead, config.lead);
    setText(themePosterEyebrow, config.posterEyebrow);
    setText(themePosterText, config.posterText);

    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", config.color);
    }

    themeButtons.forEach(function (button) {
      var isActive = button.getAttribute("data-theme-button") === theme;
      button.classList.toggle("theme-switcher__button--active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    try {
      window.localStorage.setItem("pedlab-theme", theme);
    } catch (error) {
      // Theme persistence is optional.
    }
  }

  themeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setTheme(button.getAttribute("data-theme-button"));
    });
  });

  try {
    var savedTheme = window.localStorage.getItem("pedlab-theme");
    setTheme(savedTheme === "ink-violet-dark" ? "ink-violet-dark" : "ink-violet-light");
  } catch (error) {
    setTheme("ink-violet-light");
  }

  function setMenuState(isOpen, restoreFocus) {
    if (!header || !drawer || !toggle) return;

    isOpen = isOpen && mobileQuery.matches;
    var wasOpen = header.classList.contains("header--open");
    if (!isOpen && wasOpen) {
      menuBackground.forEach(function (item) {
        item.node.inert = item.inert;
      });
      menuBackground = [];
      if (restoreFocus !== false && mobileQuery.matches) {
        toggle.focus({ preventScroll: true });
      }
    }

    header.classList.toggle("header--open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");

    if (mobileQuery.matches && !isOpen) {
      drawer.setAttribute("aria-hidden", "true");
      if ("inert" in drawer) {
        drawer.inert = true;
      } else {
        drawerFocusableItems.forEach(function (item) {
          item.setAttribute("tabindex", "-1");
        });
      }
      return;
    }

    drawer.removeAttribute("aria-hidden");
    if ("inert" in drawer) {
      drawer.inert = false;
    } else {
      drawerFocusableItems.forEach(function (item) {
        item.removeAttribute("tabindex");
      });
    }

    if (isOpen && !wasOpen) {
      if (drawerContent) drawerContent.scrollTop = 0;
      document.querySelectorAll("main, footer, .page__skip-link, .header__bar-start").forEach(function (node) {
        menuBackground.push({ node: node, inert: node.inert });
        node.inert = true;
      });
      if (drawerFocusableItems.length) {
        drawerFocusableItems[0].focus({ preventScroll: true });
      }
    }
  }

  function syncMenuMode() {
    document.documentElement.classList.remove("menu-animated");
    var focusedElement = document.activeElement;
    if (drawer && themeSwitcher) {
      var themeContainer = mobileQuery.matches ? drawerContent : header.querySelector(".header__top");
      if (themeContainer && themeSwitcher.parentNode !== themeContainer) {
        themeContainer.appendChild(themeSwitcher);
      }
      drawerFocusableItems = drawer.querySelectorAll("a, button");
    }
    setMenuState(false, false);
    if (mobileQuery.matches && drawer && drawer.contains(focusedElement)) {
      toggle.focus({ preventScroll: true });
    } else if (!mobileQuery.matches && (focusedElement === toggle || focusedElement === overlay) && drawerFocusableItems.length) {
      drawerFocusableItems[0].focus({ preventScroll: true });
    } else if (!mobileQuery.matches && themeSwitcher && themeSwitcher.contains(focusedElement)) {
      focusedElement.focus({ preventScroll: true });
    }
    if (!drawer || mobileQuery.matches) return;

    drawer.removeAttribute("aria-hidden");
    if ("inert" in drawer) drawer.inert = false;
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      document.documentElement.classList.add("menu-animated");
      setMenuState(!header.classList.contains("header--open"));
    });
  }

  if (overlay) {
    overlay.tabIndex = -1;
    overlay.addEventListener("click", function () {
      setMenuState(false);
    });
  }

  if (drawer) {
    drawer.addEventListener("click", function (event) {
      if (event.target.closest("a") && mobileQuery.matches) {
        setMenuState(false);
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (!header || !mobileQuery.matches || !header.classList.contains("header--open")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setMenuState(false);
    } else if (event.key === "Tab") {
      var first = drawerFocusableItems[0] || toggle;
      var last = toggle;
      var focusedElement = document.activeElement;
      if (event.shiftKey && focusedElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && focusedElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  if (typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener("change", syncMenuMode);
  } else if (typeof mobileQuery.addListener === "function") {
    mobileQuery.addListener(syncMenuMode);
  }
  syncMenuMode();
  document.documentElement.classList.add("menu-ready");

  function enablePageMotion() {
    var fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    fontsReady.then(function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          document.documentElement.classList.add("page-ready");
        });
      });
    });
  }

  window.addEventListener("pageshow", enablePageMotion);
  window.addEventListener("pagehide", function () {
    document.documentElement.classList.remove("page-ready");
  });
  if (document.readyState === "complete") enablePageMotion();

  var revealItems = document.querySelectorAll(".scroll-reveal");

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove("scroll-reveal--pending");
            entry.target.classList.add("scroll-reveal--visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px -42px 0px" }
    );

    revealItems.forEach(function (item) {
      item.classList.add("scroll-reveal--pending");
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("scroll-reveal--visible");
    });
  }

  var slider = document.querySelector("[data-slider]");

  if (slider) {
    var viewport = slider.querySelector(".reviews__viewport");
    var track = slider.querySelector(".reviews__track");
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".reviews__slide"));
    var prev = slider.querySelector(".reviews__button--prev");
    var next = slider.querySelector(".reviews__button--next");
    var dots = slider.querySelector(".reviews__dots");
    var counterCurrent = slider.querySelector("[data-slider-current]");
    var counterTotal = slider.querySelector("[data-slider-total]");
    var activeIndex = 0;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (viewport && track && slides.length && prev && next && dots) {
      if (counterTotal) {
        counterTotal.textContent = String(slides.length);
      }

      slides.forEach(function (slide, index) {
        var dot = document.createElement("button");
        dot.className = "reviews__dot";
        dot.type = "button";
        dot.setAttribute("aria-label", "Показать отзыв " + (index + 1));
        dot.setAttribute("aria-controls", slide.id);
        dot.addEventListener("click", function () {
          goTo(index);
        });
        dots.appendChild(dot);
      });

      function syncSliderSize() {
        var slideHeight = slides[activeIndex].getBoundingClientRect().height;
        var viewportStyle = window.getComputedStyle(viewport);
        var borderHeight = parseFloat(viewportStyle.borderTopWidth) + parseFloat(viewportStyle.borderBottomWidth);
        var slideOffset = slides[activeIndex].offsetTop;
        viewport.style.height = slideHeight + borderHeight + "px";
        track.style.transform = "translateY(-" + slideOffset + "px)";
      }

      function goTo(index) {
        activeIndex = Math.max(0, Math.min(index, slides.length - 1));
        syncSliderSize();

        slides.forEach(function (slide, slideIndex) {
          var isActive = slideIndex === activeIndex;
          slide.setAttribute("aria-hidden", String(!isActive));
          slide.toggleAttribute("inert", !isActive);
        });

        Array.prototype.slice.call(dots.children).forEach(function (dot, dotIndex) {
          var isActive = dotIndex === activeIndex;
          dot.classList.toggle("reviews__dot--active", isActive);
          dot.setAttribute("aria-pressed", String(isActive));
        });

        if (counterCurrent) {
          counterCurrent.textContent = String(activeIndex + 1);
        }

        prev.disabled = activeIndex === 0;
        next.disabled = activeIndex === slides.length - 1;
        if (document.activeElement === prev && prev.disabled) {
          next.focus({ preventScroll: true });
        } else if (document.activeElement === next && next.disabled) {
          prev.focus({ preventScroll: true });
        }
      }

      prev.addEventListener("click", function () {
        goTo(activeIndex - 1);
      });

      next.addEventListener("click", function () {
        goTo(activeIndex + 1);
      });

      slider.addEventListener("keydown", function (event) {
        var index = activeIndex;
        if (event.key === "ArrowUp" || event.key === "ArrowLeft") index--;
        else if (event.key === "ArrowDown" || event.key === "ArrowRight") index++;
        else if (event.key === "Home") index = 0;
        else if (event.key === "End") index = slides.length - 1;
        else return;

        event.preventDefault();
        goTo(index);
        if (dots.contains(event.target)) {
          dots.children[activeIndex].focus({ preventScroll: true });
        }
      });

      var touchStart = null;

      function canSwipeReviews(direction) {
        if (activeIndex + direction < 0 || activeIndex + direction >= slides.length) return false;
        var rect = viewport.getBoundingClientRect();
        var headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
        return rect.top >= headerBottom - 1 && rect.bottom <= window.innerHeight + 1;
      }

      viewport.addEventListener(
        "touchstart",
        function (event) {
          touchStart = event.touches.length === 1
            ? { x: event.touches[0].clientX, y: event.touches[0].clientY, mode: null }
            : null;
        },
        { passive: true }
      );

      viewport.addEventListener(
        "touchmove",
        function (event) {
          if (!touchStart) return;
          if (event.touches.length !== 1) {
            touchStart = null;
            return;
          }
          var deltaX = touchStart.x - event.touches[0].clientX;
          var deltaY = touchStart.y - event.touches[0].clientY;
          if (!touchStart.mode && Math.max(Math.abs(deltaX), Math.abs(deltaY)) > 8) {
            touchStart.mode = Math.abs(deltaY) > Math.abs(deltaX) * 1.5 &&
              canSwipeReviews(deltaY > 0 ? 1 : -1) && event.cancelable
              ? "slider" : "page";
          }
          if (touchStart.mode === "slider" && event.cancelable) event.preventDefault();
        },
        { passive: false }
      );

      viewport.addEventListener(
        "touchend",
        function (event) {
          if (!touchStart) return;
          var deltaX = touchStart.x - event.changedTouches[0].clientX;
          var deltaY = touchStart.y - event.changedTouches[0].clientY;
          var isSwipe = touchStart.mode === "slider";
          touchStart = null;
          if (isSwipe && Math.abs(deltaY) > 48 && Math.abs(deltaY) > Math.abs(deltaX) * 1.5) {
            goTo(activeIndex + (deltaY > 0 ? 1 : -1));
          }
        },
        { passive: true }
      );

      viewport.addEventListener("touchcancel", function () {
        touchStart = null;
      }, { passive: true });

      if (reduceMotion) {
        track.style.transition = "none";
      }

      slider.classList.add("reviews__slider--ready");
      goTo(0);
      if ("ResizeObserver" in window) {
        var sliderObserver = new ResizeObserver(syncSliderSize);
        sliderObserver.observe(track);
      } else {
        window.addEventListener("resize", syncSliderSize);
        if (document.fonts) document.fonts.ready.then(syncSliderSize);
      }
    }
  }

  var pedlabGeneral = {
    name: "PedLab",
    subject: "Сообщество PedLab",
    initials: "PL",
    contacts: {
      vk: "https://vk.me/pedlab"
    }
  };

  var tutorRegistry = {
    maxim: {
      name: "Максим Алексашин",
      subject: "История / Обществознание",
      initials: "МА",
      contacts: {
        vk: "https://vk.me/pedlab_maxim",
        telegram: "https://t.me/pedlab_maxim"
      }
    },
    anna: {
      name: "Анна Смирнова",
      subject: "Русский язык",
      initials: "АС",
      contacts: {
        vk: "https://vk.me/pedlab_anna",
        telegram: "https://t.me/pedlab_anna"
      }
    },
    dmitry: {
      name: "Дмитрий Ковалёв",
      subject: "Математика / Физика",
      initials: "ДК",
      contacts: {
        vk: "https://vk.me/pedlab_dmitry",
        telegram: "https://t.me/pedlab_dmitry"
      }
    },
    elena: {
      name: "Елена Морозова",
      subject: "Английский язык",
      initials: "ЕМ",
      contacts: {
        vk: "https://vk.me/pedlab_elena",
        telegram: "https://t.me/pedlab_elena"
      }
    },
    olga: {
      name: "Ольга Павлова",
      subject: "Химия / Биология",
      initials: "ОП",
      contacts: {
        vk: "https://vk.me/pedlab_olga",
        telegram: "https://t.me/pedlab_olga"
      }
    }
  };

  var applicationStorageKey = "pedlab-application";

  function getExamLabel(exam, examOther) {
    if (exam === "oge") return "ОГЭ";
    if (exam === "ege") return "ЕГЭ";
    if (exam === "other") return examOther ? "Другое: " + examOther : "Другое";
    return exam || "—";
  }

  function getClassLabel(classValue) {
    if (!classValue) return "—";
    return classValue + " класс";
  }

  function getContactProfile(application, tutor) {
    if (application.exam === "other") {
      return pedlabGeneral;
    }
    return tutor;
  }

  function formatPhoneMask(raw) {
    var digits = String(raw || "").replace(/\D/g, "");
    if (!digits) return "";

    if (digits.charAt(0) === "8") {
      digits = "7" + digits.slice(1);
    }
    if (digits.charAt(0) !== "7") {
      digits = "7" + digits;
    }
    digits = digits.slice(0, 11);

    var formatted = "+7";
    if (digits.length > 1) {
      formatted += " (" + digits.slice(1, Math.min(4, digits.length));
    }
    if (digits.length >= 4) {
      formatted += ") " + digits.slice(4, Math.min(7, digits.length));
    }
    if (digits.length >= 7) {
      formatted += "-" + digits.slice(7, Math.min(9, digits.length));
    }
    if (digits.length >= 9) {
      formatted += "-" + digits.slice(9, 11);
    }
    return formatted;
  }

  function initPhoneMask(input) {
    if (!input) return;

    input.addEventListener("input", function () {
      input.setCustomValidity("");
    });

    input.addEventListener("blur", function () {
      if (isValidPhone(input.value)) {
        input.value = formatPhoneMask(normalizePhone(input.value));
      }
    });
  }

  function normalizePhone(phone) {
    var digits = String(phone || "").replace(/\D/g, "");
    if (digits.length === 11 && digits.charAt(0) === "8") {
      digits = "7" + digits.slice(1);
    }
    if (digits.length === 10) {
      digits = "7" + digits;
    }
    return digits;
  }

  function isValidPhone(phone) {
    return /^7\d{10}$/.test(normalizePhone(phone));
  }

  function buildApplicationMessage(application) {
    var tutor = tutorRegistry[application.tutorId];
    var tutorName = tutor ? tutor.name : "не выбран";
    var lines = [
      "Здравствуйте! Хочу записаться в PedLab.",
      "",
      "Преподаватель: " + tutorName,
      "Экзамен: " + getExamLabel(application.exam, application.examOther),
      "Класс: " + getClassLabel(application.className),
      "Имя: " + application.name,
      "Телефон: " + application.phone,
      "",
      "Готов(а) обсудить расписание, оплату и частоту занятий."
    ];
    return lines.join("\n");
  }

  function buildContactUrl(type, contactValue, message) {
    var encodedMessage = encodeURIComponent(message);

    if (type === "telegram") {
      var telegramBase = contactValue.indexOf("http") === 0 ? contactValue : "https://t.me/" + contactValue.replace(/^@/, "");
      return telegramBase + (telegramBase.indexOf("?") === -1 ? "?" : "&") + "text=" + encodedMessage;
    }

    if (type === "vk") {
      var vkBase = contactValue.indexOf("http") === 0 ? contactValue : "https://vk.me/" + contactValue;
      return vkBase + (vkBase.indexOf("?") === -1 ? "?" : "&") + "message=" + encodedMessage;
    }

    return contactValue;
  }

  function getVkIconMarkup() {
    return (
      '<svg class="application__contact-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path fill="currentColor" d="M12.785 16.241s.288-.032.436-.194c.136-.148.132-.426.132-.426s-.02-1.304.587-1.496c.598-.19 1.367 1.259 2.183 1.814.615.422 1.082.33 1.082.33l2.177-.03s1.138-.071.598-.967c-.044-.074-.314-.659-1.618-1.864-1.366-1.261-1.183-1.057.462-3.241.996-1.328 1.393-2.138 1.269-2.484-.119-.332-.853-.244-.853-.244l-2.451.015s-.181-.025-.315.056-.518.569-.518.569-1.259 3.357-2.872 5.034c-.547.478-.765.499-.858.418-.214-.18-.16-1.456-.16-2.236 0-2.429.365-3.441-.713-3.705-.357-.086-.619-.143-1.532-.152-1.172-.011-2.164.014-2.725.273-.375.182-.664.587-.488.611.218.029.711.133.971.487.338.457.326 1.483.326 1.483s.196 2.889-.457 3.247c-.449.246-1.066-.256-2.389-2.555-.677-1.166-1.189-2.457-1.189-2.457s-.099-.238-.276-.366c-.214-.156-.512-.206-.512-.206l-2.329.015s-.349-.01-.477.161c-.114.153-.009.471-.009.471s1.816 4.248 3.872 6.393c1.886 1.963 4.031 1.833 4.031 1.833h.972z"/>' +
      "</svg>"
    );
  }

  function createContactButton(item, contactValue, message) {
    var link = document.createElement("a");
    link.className = "button " + item.className + " application__contact application__contact--" + item.type;
    link.href = buildContactUrl(item.type, contactValue, message);
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    if (item.type === "vk") {
      link.innerHTML =
        getVkIconMarkup() + '<span class="application__contact-text"><span class="application__contact-brand">VK</span> Написать в ВКонтакте</span>';
    } else {
      link.innerHTML = '<span class="application__contact-text">Написать в ' + item.label + "</span>";
    }

    return link;
  }

  function saveApplication(application) {
    try {
      window.sessionStorage.setItem(applicationStorageKey, JSON.stringify(application));
      return true;
    } catch (error) {
      return false;
    }
  }

  function loadApplication() {
    try {
      var raw = window.sessionStorage.getItem(applicationStorageKey);
      var application = raw ? JSON.parse(raw) : null;
      if (!application || typeof application !== "object" || Array.isArray(application) ||
          typeof application.tutorId !== "string" ||
          !Object.prototype.hasOwnProperty.call(tutorRegistry, application.tutorId) ||
          ["oge", "ege", "other"].indexOf(application.exam) === -1 ||
          ["8", "9", "10", "11"].indexOf(application.className) === -1 ||
          typeof application.name !== "string" || !application.name.trim() ||
          typeof application.phone !== "string" || !isValidPhone(application.phone) ||
          (application.exam === "other" &&
            (typeof application.examOther !== "string" || !application.examOther.trim()))) {
        return null;
      }
      return application;
    } catch (error) {
      return null;
    }
  }

  function createDetailRow(label, value) {
    var row = document.createElement("div");
    row.className = "application__detail";

    var dt = document.createElement("dt");
    dt.textContent = label;

    var dd = document.createElement("dd");
    dd.textContent = value;

    row.appendChild(dt);
    row.appendChild(dd);
    return row;
  }

  function initApplicationPage() {
    var application = loadApplication();
    if (!application) {
      window.location.replace("index.html#contact");
      return;
    }

    var tutor = tutorRegistry[application.tutorId];
    var contactProfile = getContactProfile(application, tutor);
    var message = buildApplicationMessage(application);
    var details = document.getElementById("application-details");
    var avatar = document.getElementById("application-avatar");
    var subject = document.getElementById("application-subject");
    var tutorNameNode = document.getElementById("application-tutor-name");
    var actions = document.getElementById("application-actions");
    var messageNode = document.getElementById("application-message-text");
    var copyButton = document.getElementById("application-copy-button");
    var summaryCopyButton = document.getElementById("application-summary-copy");
    var copyStatus = document.getElementById("application-copy-status");
    var summaryCopyStatus = document.getElementById("application-summary-copy-status");
    var messageCopyStatus = document.getElementById("application-message-copy-status");
    var lead = document.getElementById("application-lead");
    var hint = document.getElementById("application-hint");

    if (lead) {
      if (application.exam === "other") {
        lead.textContent =
          "Заявка готова. Для нестандартного запроса напишите в сообщество PedLab во ВКонтакте или скопируйте текст и отправьте преподавателю напрямую.";
      } else {
        lead.textContent =
          "Заявка для " +
          tutor.name +
          " готова. Telegram откроется с готовым текстом. Для ВКонтакте скопируйте сообщение и вставьте в диалог.";
      }
    }

    if (hint) {
      hint.textContent =
        application.exam === "other"
          ? "Сообщество PedLab во ВКонтакте — основной канал для нестандартных запросов. Текст заявки можно скопировать кнопкой ниже или в блоке «Данные для связи»."
          : "Telegram откроется с готовым текстом. Для ВКонтакте используйте «Скопировать текст» и вставьте сообщение вручную.";
    }

    if (details) {
      details.innerHTML = "";
      details.appendChild(createDetailRow("Преподаватель", tutor.name));
      details.appendChild(createDetailRow("Экзамен", getExamLabel(application.exam, application.examOther)));
      details.appendChild(createDetailRow("Класс", getClassLabel(application.className)));
      details.appendChild(createDetailRow("Имя", application.name));
      details.appendChild(createDetailRow("Телефон", application.phone));
      if (application.exam === "other") {
        details.appendChild(createDetailRow("Куда писать", "Сообщество PedLab во ВКонтакте"));
      }
    }

    if (avatar) avatar.textContent = contactProfile.initials;
    if (subject) subject.textContent = contactProfile.subject;
    if (tutorNameNode) {
      tutorNameNode.textContent = application.exam === "other" ? contactProfile.name : tutor.name;
    }
    if (messageNode) messageNode.textContent = message;

    if (actions) {
      actions.innerHTML = "";

      var contactButtons = [
        { type: "telegram", label: "Telegram", className: "button--primary" },
        { type: "vk", label: "ВКонтакте", className: "button--vk" }
      ];

      contactButtons.forEach(function (item) {
        var contactValue = contactProfile.contacts[item.type];
        if (!contactValue) return;
        actions.appendChild(createContactButton(item, contactValue, message));
      });
    }

    function setCopyStatus(text, button) {
      var activeStatus = button === summaryCopyButton ? summaryCopyStatus : messageCopyStatus;
      [copyStatus, summaryCopyStatus, messageCopyStatus].forEach(function (status) {
        if (status) status.textContent = status === activeStatus ? text : "";
      });
    }

    function copyMessage(event) {
      var button = event.currentTarget;
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        setCopyStatus("Скопируйте текст вручную из блока ниже.", button);
        return;
      }

      navigator.clipboard.writeText(message).then(
        function () {
          setCopyStatus("Текст скопирован.", button);
        },
        function () {
          setCopyStatus("Не удалось скопировать. Выделите текст вручную.", button);
        }
      );
    }

    if (copyButton) {
      copyButton.addEventListener("click", copyMessage);
    }

    if (summaryCopyButton) {
      summaryCopyButton.addEventListener("click", copyMessage);
    }
  }

  function initBookingForm() {
    var tutorSelect = document.getElementById("booking-tutor");
    var bookingForm = document.getElementById("booking-form");
    var examSelect = document.getElementById("booking-exam");
    var examOtherWrap = document.getElementById("booking-exam-other-wrap");
    var examOtherInput = document.getElementById("booking-exam-other");
    var phoneInput = document.getElementById("booking-phone");
    var nameInput = document.getElementById("booking-name");
    var formFields = bookingForm ? bookingForm.querySelector(".booking__fields") : null;
    var formMessage = document.getElementById("booking-message");
    var formUnavailable = document.getElementById("booking-unavailable");

    initPhoneMask(phoneInput);

    function syncExamOtherField() {
      if (!examSelect || !examOtherWrap || !examOtherInput) return;
      var isOther = examSelect.value === "other";
      examOtherWrap.hidden = !isOther;
      examOtherInput.required = isOther;
      if (!isOther) {
        examOtherInput.value = "";
      }
    }

    document.querySelectorAll("[data-tutor]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (tutorSelect) {
          tutorSelect.value = button.getAttribute("data-tutor") || "";
        }
      });
    });

    if (examSelect) {
      examSelect.addEventListener("change", syncExamOtherField);
      syncExamOtherField();
    }

    var queryParams = new URLSearchParams(window.location.search);
    var tutorFromQuery = queryParams.get("tutor");
    if (tutorSelect && tutorFromQuery && Object.prototype.hasOwnProperty.call(tutorRegistry, tutorFromQuery)) {
      tutorSelect.value = tutorFromQuery;
    }

    if (!bookingForm) return;

    bookingForm.addEventListener("submit", function (event) {
      event.preventDefault();

      syncExamOtherField();

      if (nameInput) nameInput.value = nameInput.value.trim();
      if (examOtherInput) examOtherInput.value = examOtherInput.value.trim();
      if (formMessage) {
        formMessage.hidden = true;
        formMessage.textContent = "";
      }

      if (!bookingForm.checkValidity()) {
        bookingForm.reportValidity();
        return;
      }

      var formData = new FormData(bookingForm);
      var tutorId = formData.get("tutor");
      var exam = formData.get("exam");
      var examOther = String(formData.get("examOther") || "").trim();
      var className = String(formData.get("class") || "").trim();
      var name = String(formData.get("name") || "").trim();
      var phone = String(formData.get("phone") || "").trim();

      if (!Object.prototype.hasOwnProperty.call(tutorRegistry, tutorId)) {
        if (tutorSelect) tutorSelect.focus();
        return;
      }

      if (exam === "other" && !examOther) {
        if (examOtherInput) examOtherInput.focus();
        return;
      }

      if (!isValidPhone(phone)) {
        if (phoneInput) {
          phoneInput.setCustomValidity("Введите телефон полностью в формате +7 (___) ___-__-__.");
          phoneInput.reportValidity();
          phoneInput.setCustomValidity("");
        }
        return;
      }

      phone = formatPhoneMask(normalizePhone(phone));

      var application = {
        tutorId: tutorId,
        exam: exam,
        examOther: examOther,
        className: className,
        name: name,
        phone: phone,
        createdAt: new Date().toISOString()
      };

      if (!saveApplication(application)) {
        if (formMessage) {
          formMessage.textContent = "Не удалось сохранить заявку. Разрешите хранилище для этого сайта в настройках браузера и повторите попытку.";
          formMessage.hidden = false;
          formMessage.focus();
        }
        return;
      }

      window.location.href = "application.html";
    });

    // Enable the form only after its submit handler is registered.
    if (formFields) formFields.disabled = false;
    if (formUnavailable) formUnavailable.hidden = true;
  }

  if (document.body.classList.contains("page--application")) {
    initApplicationPage();
  } else {
    initBookingForm();
  }
})();
