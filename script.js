(function () {
  "use strict";

  var header = document.getElementById("header");
  var drawer = document.getElementById("header-drawer");
  var toggle = header ? header.querySelector(".header__toggle") : null;
  var overlay = header ? header.querySelector(".header__overlay") : null;
  var mobileQuery = window.matchMedia("(max-width: 767px)");
  var drawerFocusableItems = drawer ? drawer.querySelectorAll("a, button") : [];
  var themeButtons = document.querySelectorAll("[data-theme-button]");
  var themeLabel = document.querySelector("[data-theme-label]");
  var themeLead = document.querySelector("[data-theme-lead]");
  var themePosterEyebrow = document.querySelector("[data-theme-poster-eyebrow]");
  var themePosterText = document.querySelector("[data-theme-poster-text]");
  var metaThemeColor = document.querySelector('meta[name="theme-color"]');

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

  function setMenuState(isOpen) {
    if (!header || !drawer || !toggle) return;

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
  }

  function syncMenuMode() {
    setMenuState(false);
    if (!drawer || mobileQuery.matches) return;

    drawer.removeAttribute("aria-hidden");
    if ("inert" in drawer) drawer.inert = false;
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      setMenuState(!header.classList.contains("header--open"));
    });
  }

  if (overlay) {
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
    if (event.key === "Escape") setMenuState(false);
  });

  if (typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener("change", syncMenuMode);
  } else if (typeof mobileQuery.addListener === "function") {
    mobileQuery.addListener(syncMenuMode);
  }
  syncMenuMode();

  var revealItems = document.querySelectorAll(".scroll-reveal");

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("scroll-reveal--visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -42px 0px" }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("scroll-reveal--visible");
    });
  }

  var slider = document.querySelector("[data-slider]");

  if (slider) {
    var track = slider.querySelector(".reviews__track");
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".reviews__slide"));
    var prev = slider.querySelector(".reviews__button--prev");
    var next = slider.querySelector(".reviews__button--next");
    var dots = slider.querySelector(".reviews__dots");
    var counterCurrent = slider.querySelector("[data-slider-current]");
    var counterTotal = slider.querySelector("[data-slider-total]");
    var activeIndex = 0;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (track && slides.length && prev && next && dots) {
      if (counterTotal) {
        counterTotal.textContent = String(slides.length);
      }

      slides.forEach(function (slide, index) {
        var dot = document.createElement("button");
        dot.className = "reviews__dot";
        dot.type = "button";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", "Показать отзыв " + (index + 1));
        dot.setAttribute("aria-controls", slide.id);
        dot.addEventListener("click", function () {
          goTo(index);
        });
        dots.appendChild(dot);
      });

      function goTo(index) {
        activeIndex = Math.max(0, Math.min(index, slides.length - 1));
        track.style.transform = "translateY(-" + activeIndex * 100 + "%)";

        slides.forEach(function (slide, slideIndex) {
          var isActive = slideIndex === activeIndex;
          slide.setAttribute("aria-hidden", String(!isActive));
          slide.toggleAttribute("inert", !isActive);
        });

        Array.prototype.slice.call(dots.children).forEach(function (dot, dotIndex) {
          var isActive = dotIndex === activeIndex;
          dot.classList.toggle("reviews__dot--active", isActive);
          dot.setAttribute("aria-selected", String(isActive));
          dot.setAttribute("tabindex", isActive ? "0" : "-1");
        });

        if (counterCurrent) {
          counterCurrent.textContent = String(activeIndex + 1);
        }

        prev.disabled = activeIndex === 0;
        next.disabled = activeIndex === slides.length - 1;
      }

      prev.addEventListener("click", function () {
        goTo(activeIndex - 1);
      });

      next.addEventListener("click", function () {
        goTo(activeIndex + 1);
      });

      slider.addEventListener("keydown", function (event) {
        if (event.key === "ArrowUp") {
          event.preventDefault();
          goTo(activeIndex - 1);
        }

        if (event.key === "ArrowDown") {
          event.preventDefault();
          goTo(activeIndex + 1);
        }
      });

      var startY = 0;

      slider.addEventListener(
        "touchstart",
        function (event) {
          startY = event.changedTouches[0].clientY;
        },
        { passive: true }
      );

      slider.addEventListener(
        "touchend",
        function (event) {
          var delta = startY - event.changedTouches[0].clientY;
          if (Math.abs(delta) > 48) {
            goTo(activeIndex + (delta > 0 ? 1 : -1));
          }
        },
        { passive: true }
      );

      if (reduceMotion) {
        track.style.transition = "none";
      }

      goTo(0);
    }
  }

  var tutorSelect = document.getElementById("booking-tutor");
  var bookingForm = document.getElementById("booking-form");
  var bookingMessage = document.getElementById("booking-message");

  document.querySelectorAll("[data-tutor]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (tutorSelect) {
        tutorSelect.value = button.getAttribute("data-tutor");
      }
    });
  });

  if (bookingForm) {
    bookingForm.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!bookingForm.checkValidity()) {
        bookingForm.reportValidity();
        return;
      }

      var formData = new FormData(bookingForm);
      var tutor = formData.get("tutor");
      var exam = formData.get("exam");
      var date = formData.get("date");
      var time = formData.get("time");

      if (bookingMessage) {
        bookingMessage.textContent =
          "Заявка принята: " + tutor + ", " + exam + ", " + date + " в " + time + ". Это демонстрационная форма.";
      }

      bookingForm.reset();
    });
  }
})();
