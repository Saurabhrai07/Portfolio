/* =========================================================
   Saurabh Rai — Portfolio interactions
   ========================================================= */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  function $(selector, context) { return (context || doc).querySelector(selector); }
  function $$(selector, context) {
    return Array.prototype.slice.call((context || doc).querySelectorAll(selector));
  }

  function getStored(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function setStored(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  /* ---------- Toasts ---------- */
  var toastStack = $("#toasts");
  function toast(message) {
    if (!toastStack) return;
    var el = doc.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="m5 13 4 4L19 7"/></svg><span></span>';
    el.querySelector("span").textContent = message;
    toastStack.appendChild(el);
    window.setTimeout(function () {
      el.classList.add("is-leaving");
      window.setTimeout(function () { el.remove(); }, 220);
    }, 2200);
  }

  /* ---------- Clipboard ---------- */
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var area = doc.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      doc.body.appendChild(area);
      area.select();
      try {
        doc.execCommand("copy");
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        area.remove();
      }
    });
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text)["catch"](function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  /* ---------- Theme (dark default, remembers choice) ---------- */
  var themeToggle = $("#themeToggle");
  var themeColorMeta = doc.querySelector('meta[name="theme-color"]');

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }
  function syncThemeColor() {
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", currentTheme() === "dark" ? "#14100d" : "#e7dccb");
    }
  }
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    setStored("theme", theme);
    syncThemeColor();
  }

  var storedTheme = getStored("theme");
  if (storedTheme === "light" || storedTheme === "dark") root.setAttribute("data-theme", storedTheme);
  syncThemeColor();

  function toggleTheme() {
    applyTheme(currentTheme() === "dark" ? "light" : "dark");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  /* ---------- Scroll progress, nav shadow, back-to-top ---------- */
  var nav = $("#nav");
  var progressEl = $("#scrollProgress");
  var toTop = $("#toTop");
  var scrollQueued = false;

  function onScrollFrame() {
    scrollQueued = false;
    var y = window.scrollY || window.pageYOffset;
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

    if (progressEl) progressEl.style.transform = "scaleX(" + ratio + ")";
    if (nav) nav.classList.toggle("is-scrolled", y > 8);
    if (toTop) toTop.classList.toggle("is-visible", y > 640);
  }
  function queueScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(onScrollFrame);
  }

  window.addEventListener("scroll", queueScroll, { passive: true });
  window.addEventListener("resize", queueScroll);
  onScrollFrame();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = $("#menuBtn");
  var navLinks = $("#navLinks");

  function closeMenu() {
    if (!menuBtn || !navLinks) return;
    menuBtn.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("is-open");
  }

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", open ? "false" : "true");
      navLinks.classList.toggle("is-open", !open);
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- Active section in nav ---------- */
  var sectionLinks = $$(".nav__links a[href^='#']");
  var sectionEls = $$("main section[id]");

  function setActiveSection(id) {
    sectionLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
    });
  }

  if ("IntersectionObserver" in window && sectionEls.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sectionEls.forEach(function (section) { spy.observe(section); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$(".reveal");
  $$(".mini-card, .cert, .skill-group, .job").forEach(function (el, index) {
    el.style.transitionDelay = (index % 6) * 45 + "ms";
  });

  if ("IntersectionObserver" in window && reveals.length) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "9999px 0px -6% 0px" }
    );
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Animated stat counters ---------- */
  var counters = $$(".stat__num[data-count]");

  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    if (isNaN(target)) return;
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    var start = null;
    var duration = 1100;
    function step(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window && counters.length) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- Rotating hero word ---------- */
  var rotator = $("#rotator");
  if (rotator && !reduceMotion) {
    var rotatorWords = ["secure", "compliant", "resilient", "audit-ready"];
    var rotatorIndex = 0;
    window.setInterval(function () {
      rotator.classList.add("is-swapping");
      window.setTimeout(function () {
        rotatorIndex = (rotatorIndex + 1) % rotatorWords.length;
        rotator.textContent = rotatorWords[rotatorIndex];
        rotator.classList.remove("is-swapping");
      }, 240);
    }, 2800);
  }

  /* ---------- Pointer spotlight ---------- */
  if (finePointer && !reduceMotion) {
    var spotQueued = false;
    var pointerX = 0;
    var pointerY = 0;

    window.addEventListener(
      "pointermove",
      function (e) {
        pointerX = e.clientX;
        pointerY = e.clientY;
        if (spotQueued) return;
        spotQueued = true;
        window.requestAnimationFrame(function () {
          spotQueued = false;
          root.style.setProperty("--mx", pointerX + "px");
          root.style.setProperty("--my", pointerY + "px");
          doc.body.classList.add("has-pointer");
        });
      },
      { passive: true }
    );
  }

  /* ---------- Subtle 3D tilt ---------- */
  function initTilt(el) {
    if (!finePointer || reduceMotion) return;
    el.classList.add("tilt");
    var frame = null;

    function move(e) {
      var rect = el.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;
      var rotateX = (0.5 - py) * 7;
      var rotateY = (px - 0.5) * 9;
      el.style.transitionDuration = "80ms";
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(function () {
        el.style.transform =
          "perspective(900px) rotateX(" + rotateX.toFixed(2) + "deg) rotateY(" +
          rotateY.toFixed(2) + "deg) translateY(-2px)";
      });
    }
    function reset() {
      if (frame) window.cancelAnimationFrame(frame);
      el.style.transform = "";
      el.style.transitionDuration = "";
    }

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", reset);
    el.addEventListener("blur", reset);
  }
  $$(".panel__card, .mini-card").forEach(initTilt);

  /* ---------- Live skills filter ---------- */
  var skillSearch = $("#skillSearch");
  if (skillSearch) {
    var skillGroups = $$("#skillsGrid .skill-group");
    var skillCount = $("#skillCount");
    var skillEmpty = $("#skillEmpty");
    var skillQuery = $("#skillQuery");
    var skillClear = $("#skillClear");

    var filterSkills = function () {
      var query = skillSearch.value.trim().toLowerCase();
      var matches = 0;

      skillGroups.forEach(function (group) {
        var heading = group.querySelector("h3");
        var groupHit = !!heading && heading.textContent.toLowerCase().indexOf(query) !== -1;
        var chips = $$(".chip", group);
        var visible = 0;

        chips.forEach(function (chip) {
          var hit = !query || groupHit || chip.textContent.toLowerCase().indexOf(query) !== -1;
          chip.classList.toggle("is-hidden", !hit);
          if (hit) visible += 1;
        });

        group.classList.toggle("is-hidden", !!query && visible === 0);
        if (query) matches += visible;
      });

      if (skillCount) skillCount.textContent = query ? matches + (matches === 1 ? " match" : " matches") : "";
      if (skillEmpty) skillEmpty.hidden = !(query && matches === 0);
      if (skillQuery) skillQuery.textContent = skillSearch.value.trim();
    };

    skillSearch.addEventListener("input", filterSkills);

    if (skillClear) {
      skillClear.addEventListener("click", function () {
        skillSearch.value = "";
        filterSkills();
        skillSearch.focus();
      });
    }

    skillSearch.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        skillSearch.value = "";
        filterSkills();
        skillSearch.blur();
      }
    });
  }

  /* ---------- T-code explorer ---------- */
  var explorerSearch = $("#explorerSearch");
  if (explorerSearch) {
    var explorerRows = $$(".explorer__row");
    var explorerCount = $("#explorerCount");
    var explorerEmpty = $("#explorerEmpty");
    var explorerList = $("#explorerList");

    var filterExplorer = function () {
      var query = explorerSearch.value.trim().toLowerCase();
      var terms = query ? query.split(/\s+/).filter(Boolean) : [];
      var shown = 0;

      explorerRows.forEach(function (row) {
        var haystack = (row.getAttribute("data-search") || "") + " " + row.textContent.toLowerCase();
        var hit = terms.every(function (term) { return haystack.indexOf(term) !== -1; });
        row.classList.toggle("is-hidden", !hit);
        if (hit) shown += 1;
      });

      if (explorerCount) explorerCount.textContent = shown;
      if (explorerEmpty) explorerEmpty.hidden = shown !== 0;
      if (explorerList) explorerList.scrollTop = 0;
    };

    explorerSearch.addEventListener("input", filterExplorer);

    explorerSearch.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        explorerSearch.value = "";
        filterExplorer();
        explorerSearch.blur();
      }
    });

    explorerRows.forEach(function (row) {
      row.addEventListener("click", function () {
        var codeEl = row.querySelector(".explorer__code");
        if (!codeEl) return;
        var code = codeEl.textContent.trim();
        copyText(code).then(
          function () { toast("Copied " + code); },
          function () { toast("Couldn't copy " + code); }
        );
      });
    });
  }

  /* ---------- Copy buttons ---------- */
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy");
      copyText(value).then(
        function () { toast("Email copied to clipboard"); },
        function () { toast("Couldn't copy — please select it manually"); }
      );
    });
  });

  /* ---------- Command palette ---------- */
  var cmdk = $("#cmdk");
  var cmdkInput = $("#cmdkInput");
  var cmdkList = $("#cmdkList");
  var cmdkBtn = $("#cmdkBtn");
  var commandEls = [];
  var commandIndex = 0;
  var allCommands = [];
  var paletteOpener = null;

  var icons = {
    section:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    theme:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    copy:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/>' +
      '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    mail:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></svg>',
    link:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>'
  };

  function scrollToSection(selector) {
    var target = doc.querySelector(selector);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  function profileHref(match) {
    var link = doc.querySelector('.contact__links a[href*="' + match + '"]');
    return link ? link.getAttribute("href") : "";
  }

  function buildCommands() {
    return [
      { group: "Sections", title: "Go to About", hint: "01", icon: "section", run: function () { scrollToSection("#about"); } },
      { group: "Sections", title: "Go to Skills", hint: "02", icon: "section", run: function () { scrollToSection("#skills"); } },
      { group: "Sections", title: "Go to Experience", hint: "03", icon: "section", run: function () { scrollToSection("#experience"); } },
      { group: "Sections", title: "Go to Credentials", hint: "04", icon: "section", run: function () { scrollToSection("#credentials"); } },
      { group: "Sections", title: "Go to Contact", hint: "05", icon: "section", run: function () { scrollToSection("#contact"); } },
      {
        group: "Actions",
        title: "Toggle dark / light theme",
        hint: function () { return currentTheme() === "dark" ? "Switch to light" : "Switch to dark"; },
        icon: "theme",
        run: toggleTheme
      },
      {
        group: "Actions",
        title: "Copy email address",
        hint: "saurabhrai9765@gmail.com",
        icon: "copy",
        run: function () {
          copyText("saurabhrai9765@gmail.com").then(
            function () { toast("Email copied to clipboard"); },
            function () { toast("Couldn't copy the email"); }
          );
        }
      },
      {
        group: "Actions",
        title: "Request resume",
        hint: "By email",
        icon: "mail",
        run: function () {
          window.location.href =
            "mailto:saurabhrai9765@gmail.com?subject=Resume%20request&body=Hi%20Saurabh%2C%0A%0ACould%20you%20send%20me%20a%20copy%20of%20your%20resume%3F%0A";
        }
      },
      {
        group: "Actions",
        title: "Open T-code explorer",
        hint: "Skills",
        icon: "section",
        run: function () {
          scrollToSection("#explorer");
          window.setTimeout(function () {
            var input = $("#explorerSearch");
            if (input) input.focus({ preventScroll: true });
          }, reduceMotion ? 0 : 500);
        }
      },
      {
        group: "Links",
        title: "Open LinkedIn",
        hint: "Profile",
        icon: "link",
        run: function () {
          var href = profileHref("linkedin");
          if (href) window.open(href, "_blank", "noopener");
        }
      },
      {
        group: "Links",
        title: "Open GitHub",
        hint: "Profile",
        icon: "link",
        run: function () {
          var href = profileHref("github");
          if (href) window.open(href, "_blank", "noopener");
        }
      }
    ];
  }

  function setCommandIndex(index) {
    if (!commandEls.length) return;
    commandIndex = (index + commandEls.length) % commandEls.length;
    commandEls.forEach(function (el, i) {
      var selected = i === commandIndex;
      el.setAttribute("aria-selected", selected ? "true" : "false");
      if (selected) {
        el.id = "cmdk-option-" + i;
        if (cmdkInput) cmdkInput.setAttribute("aria-activedescendant", el.id);
        el.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function closePalette() {
    if (cmdk && cmdk.open) cmdk.close();
  }

  function runCommand(command) {
    closePalette();
    window.setTimeout(command.run, 0);
  }

  function renderCommands(query) {
    if (!cmdkList) return;
    var q = (query || "").trim().toLowerCase();
    cmdkList.innerHTML = "";
    commandEls = [];
    commandIndex = 0;

    var lastGroup = "";
    var visibleCount = 0;

    allCommands.forEach(function (command) {
      var hint = typeof command.hint === "function" ? command.hint() : command.hint || "";
      var haystack = (command.title + " " + command.group + " " + hint).toLowerCase();
      if (q && haystack.indexOf(q) === -1) return;

      if (command.group !== lastGroup) {
        var groupEl = doc.createElement("div");
        groupEl.className = "cmdk__group";
        groupEl.textContent = command.group;
        cmdkList.appendChild(groupEl);
        lastGroup = command.group;
      }

      var item = doc.createElement("button");
      item.type = "button";
      item.className = "cmdk__item";
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", "false");
      item.innerHTML =
        (icons[command.icon] || icons.section) +
        '<span class="cmdk__item-title"></span>' +
        '<span class="cmdk__item-hint"></span>';
      item.querySelector(".cmdk__item-title").textContent = command.title;
      item.querySelector(".cmdk__item-hint").textContent = hint;
      item.addEventListener("click", function () { runCommand(command); });
      item.addEventListener("pointermove", function () {
        var i = commandEls.indexOf(item);
        if (i !== -1 && i !== commandIndex) setCommandIndex(i);
      });

      cmdkList.appendChild(item);
      commandEls.push(item);
      visibleCount += 1;
    });

    if (!visibleCount) {
      var empty = doc.createElement("p");
      empty.className = "cmdk__empty";
      empty.textContent = "No commands match “" + (query || "").trim() + "”.";
      cmdkList.appendChild(empty);
      if (cmdkInput) cmdkInput.removeAttribute("aria-activedescendant");
      return;
    }

    setCommandIndex(0);
  }

  function openPalette() {
    if (!cmdk) return;
    paletteOpener = doc.activeElement;
    allCommands = buildCommands();
    if (cmdkInput) cmdkInput.value = "";
    renderCommands("");
    if (!cmdk.open) cmdk.showModal();
    if (cmdkInput) cmdkInput.focus();
  }

  if (cmdk && cmdkInput && cmdkList) {
    if (cmdkBtn) {
      cmdkBtn.addEventListener("click", openPalette);
    }

    cmdkInput.addEventListener("input", function () {
      renderCommands(cmdkInput.value);
    });

    cmdkInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setCommandIndex(commandIndex + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setCommandIndex(commandIndex - 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        var command = commandEls[commandIndex];
        if (command) command.click();
      }
    });

    cmdk.addEventListener("click", function (e) {
      if (e.target === cmdk) closePalette();
    });

    cmdk.addEventListener("close", function () {
      if (paletteOpener && typeof paletteOpener.focus === "function") paletteOpener.focus();
      paletteOpener = null;
    });
  }

  /* ---------- Keyboard shortcuts ---------- */
  function isTypingTarget(el) {
    if (!el) return false;
    var tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  }

  doc.addEventListener("keydown", function (e) {
    var key = e.key;

    if ((e.metaKey || e.ctrlKey) && (key === "k" || key === "K")) {
      e.preventDefault();
      if (cmdk && cmdk.open) closePalette();
      else openPalette();
      return;
    }

    if (key === "/" && !isTypingTarget(e.target) && !(cmdk && cmdk.open)) {
      var input = $("#skillSearch");
      if (input) {
        e.preventDefault();
        scrollToSection("#skills");
        window.setTimeout(function () { input.focus({ preventScroll: true }); }, reduceMotion ? 0 : 350);
      }
    }
  });

  /* ---------- Footer year ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
