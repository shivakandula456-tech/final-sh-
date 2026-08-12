/* ============================================================================
   SH ENTERPRISES — main.js
   ========================================================================== */
(function () {
  "use strict";

  var CONFIG = window.SITE_CONFIG || {};
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var doc = document;

  /* Enhance root so reveal styles only apply when JS is active. */
  doc.documentElement.classList.add("js");

  /* ---- Contact links from config ---------------------------------------- */
  function buildLinks() {
    if (!CONFIG.email) return;

    var whatsappHref =
      "https://wa.me/" + CONFIG.whatsappNumber +
      "?text=" + encodeURIComponent(CONFIG.whatsappMessage);

    var mailHref =
      "mailto:" + CONFIG.email +
      "?subject=" + encodeURIComponent(CONFIG.emailSubject) +
      "&body=" + encodeURIComponent(CONFIG.emailBody);

    doc.querySelectorAll(".js-email-link").forEach(function (a) {
      a.setAttribute("href", mailHref);
    });
    doc.querySelectorAll(".js-whatsapp-link").forEach(function (a) {
      a.setAttribute("href", whatsappHref);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
    });

    var emailDisplay = doc.querySelectorAll(".js-email-display");
    emailDisplay.forEach(function (el) { el.textContent = CONFIG.email; });

    var waDisplay = doc.querySelectorAll(".js-whatsapp-display");
    waDisplay.forEach(function (el) { el.textContent = CONFIG.whatsappDisplay; });
  }

  /* ---- Year ------------------------------------------------------------- */
  function setYear() {
    var el = doc.getElementById("year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  /* ---- Navigation state on scroll --------------------------------------- */
  var nav = doc.getElementById("nav");
  var hero = doc.querySelector(".hero");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var scrolled = y > 60;

    if (nav) nav.classList.toggle("nav--solid", scrolled);
    if (hero && !reducedMotion) hero.classList.toggle("hero--scrolled", y > 40);
  }

  function requestScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScroll();
      updateScrollProgress();
      ticking = false;
    });
  }

  function updateScrollProgress() {
    var bar = doc.querySelector("#scrollProgress span");
    if (!bar) return;
    var scrollTop = window.pageYOffset || doc.documentElement.scrollTop || 0;
    var max = Math.max(1, doc.documentElement.scrollHeight - window.innerHeight);
    var progress = Math.min(1, Math.max(0, scrollTop / max));
    bar.style.width = (progress * 100).toFixed(2) + "%";
  }

  /* ---- Mobile menu -------------------------------------------------------- */
  var toggle = doc.getElementById("navToggle");
  var menu = doc.getElementById("mobileMenu");
  var openMenu = false;

  function setMenuOpen(open) {
    openMenu = open;
    if (menu) menu.hidden = !open;
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      toggle.classList.toggle("is-open", open);
    }
    doc.body.classList.toggle("is-locked", open);
    if (open && toggle) toggle.focus();
  }

  function initMenu() {
    if (!toggle || !menu) return;

    toggle.addEventListener("click", function () {
      setMenuOpen(!openMenu);
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && openMenu) setMenuOpen(false);
    });
  }

  /* ---- Reveal on scroll --------------------------------------------------- */
  function initReveal() {
    var items = Array.prototype.slice.call(doc.querySelectorAll("[data-reveal]"));
    if (!items.length) return;

    function reveal(el) {
      if (!el.classList.contains("is-visible")) {
        el.classList.add("is-visible");
      }
    }

    function revealAll() {
      items.forEach(reveal);
    }

    function revealInViewport() {
      var viewportHeight = window.innerHeight || doc.documentElement.clientHeight;
      var preloadMargin = Math.max(160, Math.round(viewportHeight * 0.18));

      items.forEach(function (el) {
        if (el.classList.contains("is-visible")) return;

        var rect = el.getBoundingClientRect();
        var inRange = rect.top <= viewportHeight + preloadMargin && rect.bottom >= -preloadMargin;

        if (inRange) reveal(el);
      });
    }

    /* Reduced motion and older browsers: never leave content hidden. */
    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealAll();
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting || entry.intersectionRatio > 0) {
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: [0, 0.01, 0.12], rootMargin: "0px 0px 12% 0px" });

    items.forEach(function (el) { io.observe(el); });

    /*
     * Mobile-browser fallback:
     * IntersectionObserver can occasionally miss a clipped/lazy media frame
     * during fast scrolling or when the page is restored from browser history.
     * The viewport check is deliberately lightweight and only reveals elements
     * near the viewport. It guarantees that media cannot remain permanently blank.
     */
    var ticking = false;
    function fallbackCheck() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        revealInViewport();
      });
    }

    window.addEventListener("scroll", fallbackCheck, { passive: true });
    window.addEventListener("resize", fallbackCheck, { passive: true });
    window.addEventListener("orientationchange", fallbackCheck, { passive: true });
    window.addEventListener("pageshow", fallbackCheck, { passive: true });
    doc.addEventListener("visibilitychange", fallbackCheck, { passive: true });

    /* Initial check + a delayed check for lazy-loaded/late-layout content. */
    revealInViewport();
    window.setTimeout(revealInViewport, 500);
    window.setTimeout(revealInViewport, 1500);
  }

  /* ---- Lightbox ------------------------------------------------------------ */
  var lightbox = doc.getElementById("lightbox");
  var currentIndex = 0;
  var items = [];
  var lastFocused = null;

  function lightboxControls() {
    return lightbox.querySelectorAll("button");
  }

  function showSlide(index, animate) {
    var len = items.length;
    currentIndex = ((index % len) + len) % len;
    var item = items[currentIndex];
    var img = item.querySelector("img");

    var lbImg = lightbox.querySelector(".lightbox__img");
    var lbCount = lightbox.querySelector(".lightbox__count");

    lbImg.setAttribute("src", img.getAttribute("src"));
    lbImg.setAttribute("alt", img.getAttribute("alt"));
    if (lbCount) {
      var pad = function (n) { return (n < 10 ? "0" : "") + n; };
      lbCount.textContent = pad(currentIndex + 1) + " / " + pad(len);
    }

    if (animate !== false) {
      lbImg.style.opacity = 0;
      window.requestAnimationFrame(function () {
        lbImg.style.transition = "opacity 0.25s ease";
        lbImg.style.opacity = 1;
      });
    }
  }

  function openLightbox(index) {
    lastFocused = doc.activeElement;
    lightbox.hidden = false;
    showSlide(index, false);
    lightbox.querySelector(".lightbox__close").focus();
    doc.body.classList.add("is-locked");
  }

  function closeLightbox() {
    lightbox.hidden = true;
    doc.body.classList.remove("is-locked");
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function initLightbox() {
    if (!lightbox) return;

    items = Array.prototype.slice.call(
      doc.querySelectorAll("#gallery .g-item__btn")
    );

    items.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        openLightbox(i);
      });
    });

    lightbox.querySelector(".lightbox__close").addEventListener("click", closeLightbox);

    var prevBtn = lightbox.querySelector(".lightbox__prev");
    var nextBtn = lightbox.querySelector(".lightbox__next");

    function step(dir) {
      if (lightbox.hidden) return;
      showSlide(currentIndex + dir);
    }

    prevBtn.addEventListener("click", function () { step(-1); });
    nextBtn.addEventListener("click", function () { step(1); });

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    doc.addEventListener("keydown", function (e) {
      if (lightbox.hidden) return;
      if (e.key === "Escape") { closeLightbox(); return; }

      var controls = lightboxControls();
      var controlIndex = Array.prototype.indexOf.call(controls, doc.activeElement);

      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "Tab") {
        if (controlIndex === -1) { controls[0].focus(); e.preventDefault(); return; }
        var next = e.shiftKey ? controlIndex - 1 : controlIndex + 1;
        if (next < 0) next = controls.length - 1;
        if (next >= controls.length) next = 0;
        controls[next].focus();
        e.preventDefault();
      }
    });
  }

  /* ---- Video autoplay + mobile fallback -------------------------------- */
  function initVideoProductionFallback() {
    var videos = Array.prototype.slice.call(doc.querySelectorAll("video"));
    if (!videos.length) return;

    videos.forEach(function (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");

      function markReady() {
        video.classList.add("is-ready");
        video.classList.remove("is-video-failed");
      }

      function markFailed() {
        video.classList.add("is-video-failed");
      }

      video.addEventListener("loadeddata", markReady, { once: true });
      video.addEventListener("canplay", markReady, { once: true });
      video.addEventListener("error", markFailed);
      video.addEventListener("stalled", function () {
        window.setTimeout(function () {
          if (video.readyState < 2) markFailed();
        }, 2500);
      }, { once: true });

      /*
       * Autoplay is best-effort. A rejected play() promise is expected on
       * some browsers and must never break the page.
       */
      var attempt = video.play();
      if (attempt && typeof attempt.catch === "function") {
        attempt.catch(function () {
          video.classList.add("autoplay-blocked");
        });
      }
    });
  }

  function initVideo() {
    var video = doc.querySelector(".hero__video");
    var playButton = doc.querySelector(".hero__video-play");
    if (!video) return;

    /*
     * Mobile browsers can reject autoplay even for a muted, inline video.
     * Treat autoplay as an enhancement: the poster is always the fallback,
     * and a real user gesture can start the video when autoplay is denied.
     */
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    function showPlayButton() {
      if (!playButton) return;
      playButton.hidden = false;
    }

    function hidePlayButton() {
      if (!playButton) return;
      playButton.hidden = true;
    }

    function tryPlay() {
      if (reducedMotion) {
        video.pause();
        showPlayButton();
        return;
      }

      var attempt;
      try {
        attempt = video.play();
      } catch (err) {
        showPlayButton();
        return;
      }

      if (attempt && typeof attempt.catch === "function") {
        attempt.then(function () {
          hidePlayButton();
        }).catch(function () {
          showPlayButton();
        });
      }
    }

    if (playButton) {
      playButton.addEventListener("click", function () {
        video.muted = true;
        var attempt;
        try {
          attempt = video.play();
        } catch (err) {
          showPlayButton();
          return;
        }

        if (attempt && typeof attempt.then === "function") {
          attempt.then(function () {
            hidePlayButton();
          }).catch(function () {
            showPlayButton();
          });
        }
      });
    }

    video.addEventListener("loadeddata", tryPlay, { once: true });
    video.addEventListener("canplay", tryPlay, { once: true });
    video.addEventListener("playing", hidePlayButton);
    video.addEventListener("error", showPlayButton);

    /* If a browser pauses background media, resume when the page is visible. */
    doc.addEventListener("visibilitychange", function () {
      if (!doc.hidden && video.paused && !reducedMotion) tryPlay();
    });

    /* Start immediately for browsers that already have enough data. */
    tryPlay();
  }

  /* ---- Desktop project cursor -------------------------------------------- */
  function initProjectCursor() {
    var cursor = doc.querySelector(".project-cursor");
    if (!cursor || !window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (reducedMotion) return;

    var targets = Array.prototype.slice.call(doc.querySelectorAll(".g-item__btn"));
    if (!targets.length) return;

    var x = window.innerWidth / 2;
    var y = window.innerHeight / 2;
    var raf = 0;

    function move(e) {
      x = e.clientX;
      y = e.clientY;
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        raf = 0;
        cursor.style.left = x + "px";
        cursor.style.top = y + "px";
      });
    }

    targets.forEach(function (target) {
      target.addEventListener("mouseenter", function () { cursor.classList.add("is-active"); });
      target.addEventListener("mouseleave", function () { cursor.classList.remove("is-active"); });
      target.addEventListener("mousedown", function () { cursor.classList.add("is-down"); });
      target.addEventListener("mouseup", function () { cursor.classList.remove("is-down"); });
    });

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("blur", function () { cursor.classList.remove("is-active", "is-down"); });
  }

  /* ---- Active navigation state -------------------------------------------- */
  function initActiveNav() {
    if (!nav || !("IntersectionObserver" in window)) return;

    var links = Array.prototype.slice.call(nav.querySelectorAll(".nav__links a"));
    if (!links.length) return;

    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute("href").slice(1);
      if (id) map[id] = a;
    });

    var io = new IntersectionObserver(function (entries) {
      var activeId = null;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) activeId = entry.target.id;
      });
      if (!activeId) return;
      links.forEach(function (a) {
        a.classList.toggle("is-active", map[activeId] === a);
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    Object.keys(map).forEach(function (id) {
      var section = doc.getElementById(id);
      if (section) io.observe(section);
    });
  }



  /* ---- Process stage activation ----------------------------------------- */
  function initProcessStages() {
    var stages = Array.prototype.slice.call(doc.querySelectorAll('[data-stage]'));
    var progress = doc.querySelector('.process__rail-progress');
    if (!stages.length) return;
    function activate(stage) {
      stages.forEach(function (item) { item.classList.toggle('is-active', item === stage); });
      if (progress) progress.style.height = (((stages.indexOf(stage) + 1) / stages.length) * 100) + '%';
    }
    if (reducedMotion || !('IntersectionObserver' in window)) { activate(stages[0]); return; }
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) { if (entry.isIntersecting) activate(entry.target); });
    }, { rootMargin:'-36% 0px -42% 0px', threshold:0 });
    stages.forEach(function(stage) { observer.observe(stage); });
    activate(stages[0]);
  }

  /* ---- Mobile WhatsApp action ------------------------------------------- */
  function initMobileWhatsApp() {
    var cta = doc.querySelector('.mobile-whatsapp');
    var contact = doc.getElementById('contact');
    if (!cta || !CONFIG.whatsappNumber) return;
    cta.href = 'https://wa.me/' + CONFIG.whatsappNumber + '?text=' + encodeURIComponent(CONFIG.whatsappMessage);
    cta.target = '_blank';
    cta.rel = 'noopener';
    if ('IntersectionObserver' in window && contact) {
      var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) { cta.classList.toggle('is-hidden', entry.isIntersecting); });
      }, { threshold:.15 });
      observer.observe(contact);
    }
  }

  /* ---- Image error safety ----------------------------------------------- */
  function initImageLoadState() {
    var images = Array.prototype.slice.call(doc.querySelectorAll("img"));
    images.forEach(function (img) {
      img.addEventListener("load", function () {
        var frame = img.closest(".media-frame, .g-item, .cta__bg");
        if (frame) frame.classList.remove("media-error");
      }, { once: true });

      img.addEventListener("error", function () {
        var frame = img.closest(".media-frame, .g-item, .cta__bg");
        if (frame) {
          frame.classList.add("media-error", "is-visible");
        }
      }, { once: true });
    });
  }

  function initImageSafety() {
    doc.querySelectorAll('img').forEach(function(img) {
      img.addEventListener('error', function() {
        var frame = img.closest('.media-frame, .g-item, .cta__bg');
        if (frame) {
          frame.classList.add('media-error', 'is-visible');
        }
      }, { once:true });
    });
  }

  /* ---- Boot --------------------------------------------------------------- */
  function initServiceIndex() {
    var links = Array.prototype.slice.call(doc.querySelectorAll("[data-service-link]"));
    var services = Array.prototype.slice.call(doc.querySelectorAll("[data-service]"));
    if (!links.length || !services.length) return;

    function activate(key) {
      links.forEach(function (link) {
        link.classList.toggle("is-active", link.getAttribute("data-service-link") === key);
      });
      services.forEach(function (service) {
        service.classList.toggle("is-selected", service.getAttribute("data-service") === key);
      });
    }

    links.forEach(function (link) {
      link.addEventListener("mouseenter", function () {
        activate(link.getAttribute("data-service-link"));
      });
      link.addEventListener("focus", function () {
        activate(link.getAttribute("data-service-link"));
      });
      link.addEventListener("click", function () {
        activate(link.getAttribute("data-service-link"));
      });
    });

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        var visible = entries
          .filter(function (entry) { return entry.isIntersecting; })
          .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];

        if (visible && visible.target.getAttribute("data-service")) {
          activate(visible.target.getAttribute("data-service"));
        }
      }, { rootMargin: "-30% 0px -45% 0px", threshold: [0, .15, .35, .6] });

      services.forEach(function (service) { observer.observe(service); });
    }

    activate("tensile");
  }


  /* ---- Project Assistant ------------------------------------------------- */
  function initProjectAssistant() {
    var launcher = doc.querySelector("#projectAssistantLauncher");
    var panel = doc.querySelector("#projectAssistant");
    if (!launcher || !panel) return;

    var close = panel.querySelector(".project-assistant__close");
    var intro = panel.querySelector("[data-assistant-step='intro']");
    var flow = panel.querySelector(".project-assistant__flow");
    var steps = Array.prototype.slice.call(panel.querySelectorAll(".project-assistant__step"));
    var progressBar = panel.querySelector(".project-assistant__progress-bar i");
    var progressText = panel.querySelector(".project-assistant__progress-text");
    var result = panel.querySelector(".project-assistant__result");
    var whatsapp = panel.querySelector("[data-assistant-whatsapp]");
    var note = panel.querySelector("[data-assistant-note]");
    var answers = {};
    var current = 0;

    function open() {
      panel.hidden = false;
      launcher.classList.add("is-open");
      launcher.setAttribute("aria-expanded", "true");
      var first = panel.querySelector("[data-assistant-start]");
      if (first) first.focus();
    }

    function closePanel() {
      panel.hidden = true;
      launcher.classList.remove("is-open");
      launcher.setAttribute("aria-expanded", "false");
      launcher.focus();
    }

    function showStep(index) {
      current = index;
      steps.forEach(function (step, i) {
        step.classList.toggle("is-active", i === index);
      });
      if (progressBar) progressBar.style.width = (((index + 1) / 5) * 100) + "%";
      if (progressText) progressText.textContent = (index + 1) + " / 5";
    }

    function reset() {
      answers = {};
      current = 0;
      intro.hidden = false;
      flow.hidden = true;
      result.hidden = true;
      if (note) note.value = "";
      showStep(0);
    }

    function start() {
      intro.hidden = true;
      flow.hidden = false;
      result.hidden = true;
      showStep(0);
      var firstChoice = steps[0] && steps[0].querySelector("button");
      if (firstChoice) firstChoice.focus();
    }

    function makeWhatsAppUrl() {
      var site = window.SITE_CONFIG || {};
      var number = String(site.whatsappNumber || "").replace(/[^\d]/g, "");
      var lines = [
        "Hello SH Enterprises, I would like to discuss a project.",
        "",
        "PROJECT ENQUIRY",
        "Service: " + (answers.service || "Not specified"),
        "Location: " + (answers.location || "Not specified"),
        "Approx. scale: " + (answers.scale || "Not specified"),
        "Start timing: " + (answers.timeline || "Not specified")
      ];
      var noteValue = note && note.value.trim();
      if (noteValue) {
        lines.push("Project note: " + noteValue);
      }
      lines.push("", "Sent via the SH Enterprises Project Assistant.");
      return "https://wa.me/" + number + "?text=" + encodeURIComponent(lines.join("\n"));
    }

    function finish() {
      if (whatsapp) whatsapp.href = makeWhatsAppUrl();
      flow.hidden = true;
      result.hidden = false;
      var link = panel.querySelector("[data-assistant-whatsapp]");
      if (link) link.focus();
    }

    launcher.addEventListener("click", function () {
      if (panel.hidden) open();
      else closePanel();
    });

    if (close) close.addEventListener("click", closePanel);

    var startButton = panel.querySelector("[data-assistant-start]");
    if (startButton) startButton.addEventListener("click", start);

    panel.querySelectorAll(".project-assistant__choices button").forEach(function (button) {
      button.addEventListener("click", function () {
        var step = button.closest(".project-assistant__step");
        var stepNumber = Number(step.getAttribute("data-step"));
        var value = button.getAttribute("data-value");

        if (stepNumber === 1) answers.service = value;
        if (stepNumber === 2) answers.location = value;
        if (stepNumber === 3) answers.scale = value;
        if (stepNumber === 4) answers.timeline = value;

        if (stepNumber < 4) {
          showStep(stepNumber);
        } else {
          showStep(4);
        }
      });
    });

    var finishButton = panel.querySelector("[data-assistant-finish]");
    if (finishButton) finishButton.addEventListener("click", finish);

    var resetButton = panel.querySelector("[data-assistant-reset]");
    if (resetButton) resetButton.addEventListener("click", reset);

    panel.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closePanel();
    });

    doc.addEventListener("click", function (event) {
      if (panel.hidden) return;
      if (panel.contains(event.target) || launcher.contains(event.target)) return;
      closePanel();
    });

    reset();
  }

  function boot() {
    buildLinks();
    setYear();
    initMenu();
    initReveal();
    initLightbox();
    initVideo();
    initVideoProductionFallback();
    initActiveNav();
    initProcessStages();
    initMobileWhatsApp();
    initImageSafety();
    initImageLoadState();
    initServiceIndex();
    initProjectCursor();
    initProjectAssistant();

    /* Reveal styles are now opt-in; if any initialization fails later,
       content still remains visible rather than being hidden. */
    doc.documentElement.classList.add("reveal-ready");

    window.addEventListener("scroll", requestScroll, { passive: true });
    window.addEventListener("resize", requestScroll, { passive: true });
    window.addEventListener("orientationchange", requestScroll, { passive: true });
    window.addEventListener("pageshow", requestScroll, { passive: true });
    onScroll();
    updateScrollProgress();
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();