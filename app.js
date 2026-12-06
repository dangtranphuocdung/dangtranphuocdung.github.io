(() => {
  "use strict";

  // Flip any entry to true after dropping the matching file into assets/
  const AVAILABLE_MEDIA = {
    nckuPreview: { enabled: false, type: "video", src: "assets/ncku-preview.mp4" },
    ucPreview: { enabled: false, type: "img", src: "assets/uc-preview.jpg", alt: "STM32F303 and ChipWhisperer Husky side-channel testbench" },
    mark1Preview: { enabled: false, type: "video", src: "assets/mark1-preview.mp4" },
    ecosortPreview: { enabled: false, type: "img", src: "assets/ecosort-preview.jpg", alt: "ECOSORT Raspberry Pi 5 and 8-servo waste sorting enclosure" }
  };

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const mobileThemeBtn = document.getElementById("mobile-theme-btn");
  const themeIcon = document.getElementById("theme-icon");
  const themeLabel = document.getElementById("theme-label");

  // 1. Light / Dark Theme
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);
    const dark = theme === "dark";
    if (themeIcon) themeIcon.textContent = dark ? "\u2600" : "\u263E";
    if (themeLabel) themeLabel.textContent = dark ? "Light" : "Dark";
  }

  const savedTheme = localStorage.getItem("portfolio-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

  const toggleTheme = () => applyTheme((root.getAttribute("data-theme") || "light") === "dark" ? "light" : "dark");
  if (themeToggle) themeToggle.addEventListener("click", toggleTheme);
  if (mobileThemeBtn) mobileThemeBtn.addEventListener("click", toggleTheme);

  // Hydrate 16:9 card previews when real assets are enabled
  document.querySelectorAll("[data-preview-slot]").forEach((slotEl) => {
    const key = slotEl.getAttribute("data-preview-slot");
    const cfg = AVAILABLE_MEDIA[key];
    if (!cfg || !cfg.enabled) return;
    slotEl.innerHTML = "";
    if (cfg.type === "video") {
      slotEl.innerHTML = `<video autoplay muted loop playsinline preload="metadata"><source src="${cfg.src}" type="video/mp4" /></video>`;
    } else {
      slotEl.innerHTML = `<img src="${cfg.src}" alt="${cfg.alt || ""}" />`;
    }
  });

  // 2. Mobile Nav
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = !mobileNav.classList.contains("is-open");
      mobileNav.classList.toggle("is-open", isOpen);
      mobileNav.hidden = !isOpen;
      mobileBtn.setAttribute("aria-expanded", String(isOpen));
    });
    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileNav.classList.remove("is-open");
        mobileNav.hidden = true;
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Scroll Progress & Back to Top
  const progressBar = document.getElementById("scroll-progress");
  const backToTop = document.getElementById("back-to-top");
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);

  function onScroll() {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    if (progressBar) progressBar.style.width = `${Math.min(100, (window.scrollY / max) * 100).toFixed(1)}%`;
    if (backToTop) backToTop.hidden = window.scrollY < 260;

    let active = "";
    const pos = window.scrollY + 130;
    sections.forEach((s) => { if (s.offsetTop <= pos) active = `#${s.id}`; });
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === active));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (backToTop) backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // 4. Lightweight IntersectionObserver Scroll Reveal (0.45s, 12px, once)
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealTargets = Array.from(document.querySelectorAll(".reveal, .exp-card, .proj-card, .bio-card, .info-card"));

  function revealElement(el) {
    if (!el.classList.contains("reveal-pending")) return;
    el.classList.add("reveal-animating");
    requestAnimationFrame(() => el.classList.add("is-visible"));
    setTimeout(() => {
      el.classList.remove("reveal-pending", "reveal-animating", "is-visible");
    }, 480);
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    const foldCutoff = window.innerHeight * 0.94;
    const belowFold = [];
    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > foldCutoff) {
        el.classList.add("reveal-pending");
        belowFold.push(el);
      }
    });

    if (belowFold.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              revealElement(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );
      belowFold.forEach((el) => io.observe(el));

      document.querySelectorAll('a[href^="#"]').forEach((a) => {
        a.addEventListener("click", () => {
          belowFold.forEach((el) => {
            revealElement(el);
            io.unobserve(el);
          });
        });
      });
    }
  }

  // 5. Copy Email + Toast
  const copyBtn = document.getElementById("copy-email-btn");
  const toast = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2000);
  }
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-email");
      try { await navigator.clipboard.writeText(email); showToast(`Copied ${email}`); }
      catch (_) { showToast(email); }
    });
  }

  // 6. Inline Interactive Block Diagrams inside Experience Rows
  const INLINE_SPECS = {
    ncku: {
      cam: "1280×720 fixed-focus capture · live cv2.undistort rectification",
      vis: "YOLO26-seg OBB masks + 2D-to-3D ray-plane intersection (98.0% recall)",
      can: "500 Hz Pinocchio IK + 921.6 kbps CAN bus · 4-tier hybrid rack extraction"
    },
    uc: {
      stm: "UART seed wrappers · deterministic AES & ML-KEM-512 runs",
      cw: "1x synchronous sampling across 3.0M cycles · 200,500 traces (88.8 GB)",
      cpa: "NumPy mmap streaming · 16/16 AES keys via CPA · TVLA |t| < 4.5"
    }
  };

  document.querySelectorAll("[data-inline-diagram]").forEach((diag) => {
    const key = diag.getAttribute("data-inline-diagram");
    const specs = INLINE_SPECS[key];
    const specEl = diag.querySelector("[data-inline-spec]");
    const nodes = Array.from(diag.querySelectorAll(".mini-node"));
    if (!specs || !specEl) return;

    function activateNode(btn) {
      const nodeKey = btn.getAttribute("data-node");
      nodes.forEach((n) => {
        const isActive = n === btn;
        n.classList.toggle("active", isActive);
        n.setAttribute("aria-selected", String(isActive));
      });
      if (specs[nodeKey]) specEl.textContent = specs[nodeKey];
    }

    nodes.forEach((btn, idx) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        activateNode(btn);
      });
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const dir = e.key === "ArrowRight" ? 1 : -1;
          const next = nodes[(idx + dir + nodes.length) % nodes.length];
          next.focus();
          activateNode(next);
        }
      });
    });
  });

  // 7. Case Study Data & Modal (Always hidden on load)
  const CASES = {
    ncku: {
      tag: "ROBOTICS CO-OP · NCKU",
      title: "6-DOF Monocular Pick-and-Place & Rack Automation",
      sub: "National Cheng Kung University · Aug 2026 – Present",
      hasCompare: true,
      media: {
        ready: AVAILABLE_MEDIA.nckuPreview.enabled,
        type: "video",
        src: AVAILABLE_MEDIA.nckuPreview.src,
        badge: "VIDEO DEMO SLOT",
        desc: "6-DOF arm picking Falcon tubes via 2D ray-plane localization & 4-tier Petri-dish / 96-well-plate extraction.",
        path: "assets/ncku-preview.mp4"
      },
      diagram: [
        { k: "cam", tag: "SENSOR", name: "2D USB Webcam", sub: "Focus 0 · MJPG", meta: "1280×720 · On-the-fly cv2.undistort", body: "Replaced RGB-D hardware with fixed-focus monocular capture and live frame rectification." },
        { k: "vis", tag: "VISION", name: "YOLO26-seg + Ray-Plane", sub: "98.0% Recall", meta: "47 ms Inference + 60 ms Projection", body: "Segmentation masks drive OBB jaw orientation while camera rays intersect the calibrated table plane." },
        { k: "kin", tag: "CONTROLS", name: "Pinocchio FK/IK", sub: "500 Hz Loop", meta: "2.8x URDF Wrist-Mass Error Fixed", body: "Corrected CAD wrist inertia with hysteresis velocity lock plus hybrid joint/Cartesian lift paths." },
        { k: "can", tag: "ACTUATION", name: "CAN Bus + Web UI", sub: "921.6 kbps", meta: "7 Damiao Actuators + E-Stop", body: "Rebuilt faulted CAN joint, tuned PID gains for slow slides, and built an async Tornado control station." }
      ],
      facts: [
        { label: "PROBLEM", text: "RGB-D cost/complexity, 2.8x URDF wrist drift during teaching, and top-down IK branch flips." },
        { label: "BUILT", text: "2D ray-plane localization, CAD-calibrated gravity comp, PID tuning, and AprilTag hybrid lift paths." },
        { label: "OUTCOME", text: "91.8% pick-and-place success (100% center/left) and 98.0% recall across 147 logged trials." }
      ]
    },
    uc: {
      tag: "UNDERGRADUATE RESEARCHER · UC",
      title: "ML-KEM-512 & AES Side-Channel Capture Bench",
      sub: "University of Cincinnati Protégé Program · May – Aug 2026",
      hasCompare: false,
      media: {
        ready: AVAILABLE_MEDIA.ucPreview.enabled,
        type: "img",
        src: AVAILABLE_MEDIA.ucPreview.src,
        badge: "TESTBENCH PHOTO SLOT",
        desc: "STM32F303 target board wired to ChipWhisperer Husky for synchronous 1x power trace capture.",
        path: "assets/uc-preview.jpg"
      },
      diagram: [
        { k: "uart", tag: "WRAPPER", name: "UART Seed Inject", sub: "C / C++", meta: "Deterministic PRNG Seeding", body: "Ported ML-KEM-512 and masked AES to STM32F303 with UART wrappers for repeatable leakage triggers." },
        { k: "husky", tag: "CAPTURE", name: "CW Husky", sub: "1x Sync", meta: "3.0M-Cycle Execution Fit", body: "Captured 200,000 masked AES traces (76.8 GB) and 500 ML-KEM-512 traces (12 GB)." },
        { k: "mmap", tag: "PIPELINE", name: "NumPy mmap", sub: "88.8 GB", meta: "Out-of-Core Streaming", body: "Eliminated host RAM overflow by streaming compressed .npz archives via read-only memory mapping." },
        { k: "cpa", tag: "VERIFY", name: "CPA & TVLA", sub: "16/16 Keys", meta: "|t| < 4.5 Verified", body: "Recovered all 16 AES-128 key bytes over 50k traces and localized ML-KEM-512 leakage regions." }
      ],
      facts: [
        { label: "PROBLEM", text: "3.0M-cycle post-quantum captures and 88.8 GB trace archives exceeded host memory limits." },
        { label: "BUILT", text: "STM32F303 UART seed wrappers, 1x sync Husky acquisition, and read-only NumPy mmap analysis." },
        { label: "OUTCOME", text: "16/16 AES key bytes recovered via CPA (50k traces) and masking verified via TVLA (|t| < 4.5)." }
      ]
    },
    mark1: {
      tag: "BEST HARDWARE HACK (1ST / 60+) · REVOLUTIONUC",
      title: "MARK I: KINETIC — Wearable 3D Gesture Controller",
      sub: "24-Hour Hackathon Build · Mar 2026",
      hasCompare: false,
      links: [
        { label: "Devpost Submission ↗", url: "https://devpost.com/software/mark-i-kinetic" },
        { label: "GitHub Repository ↗", url: "https://github.com/andrew-dang045/MARK-1-KINETIC" }
      ],
      media: {
        ready: AVAILABLE_MEDIA.mark1Preview.enabled,
        type: "video",
        src: AVAILABLE_MEDIA.mark1Preview.src,
        badge: "DEMO VIDEO SLOT",
        desc: "Hands-free 2D cursor tracking, swipe gestures, air-drawn letters, and magnetic Hall-effect zoom.",
        path: "assets/mark1-preview.mp4"
      },
      diagram: [
        { k: "imu", tag: "SENSOR", name: "MPU6050 + Hall", sub: "6-Axis + Mag", meta: "Kalman / EMA Drift Filter", body: "Fused 6-axis IMU orientation with a Linear Hall Effect sensor for drift-free cursor & in-air zoom." },
        { k: "esp", tag: "FIRMWARE", name: "ESP32 Dual-Loop", sub: "Real-Time", meta: "Concurrent Cursor + Swipe", body: "Executed HID mouse emulation and gesture windowing simultaneously on ESP32." },
        { k: "lstm", tag: "MODEL", name: "Bi-LSTM", sub: ">90% Acc", meta: "~100 3D Trajectories", body: "Classified 4 air-drawn alphabet characters at >90% accuracy." }
      ],
      facts: [
        { label: "PROBLEM", text: "Raw IMU cursor drift and single-loop blocking broke simultaneous pointer & gesture control." },
        { label: "BUILT", text: "Dual-loop ESP32 firmware with Kalman/EMA filtering, Hall-effect zoom, and Bi-LSTM classifier." },
        { label: "OUTCOME", text: "Won Best Hardware Hack out of 60+ teams with >90% character recognition accuracy." }
      ]
    },
    ecosort: {
      tag: "24H MECHATRONICS · MAKEUC",
      title: "ECOSORT — Automated Waste Sorting Enclosure",
      sub: "24-Hour Hackathon Build · Nov 2025",
      hasCompare: false,
      links: [
        { label: "Devpost Submission ↗", url: "https://devpost.com/software/ecosort-1exsmy" },
        { label: "GitHub Repository ↗", url: "https://github.com/Rie109/Hackathon" }
      ],
      media: {
        ready: AVAILABLE_MEDIA.ecosortPreview.enabled,
        type: "img",
        src: AVAILABLE_MEDIA.ecosortPreview.src,
        badge: "HARDWARE PHOTO SLOT",
        desc: "Live Raspberry Pi 5 YOLOv11 classification routing waste through 8 PWM servo gates.",
        path: "assets/ecosort-preview.jpg"
      },
      diagram: [
        { k: "cam", tag: "VISION", name: "Arducam + YOLOv11", sub: "2-Class", meta: "Landfill vs. Recyclable", body: "Real-time edge classification running directly on Raspberry Pi 5." },
        { k: "gpio", tag: "ACTUATION", name: "8 PWM Servos", sub: "2 Gates", meta: "Python GPIO + Breadboard", body: "Wired 8 PWM servo channels across 2 mechanical routing gates inside a custom enclosure." }
      ],
      facts: [
        { label: "PROBLEM", text: "Coupling live edge object detection to physical multi-gate routing within 24 hours." },
        { label: "BUILT", text: "YOLOv11 + Arducam pipeline on Raspberry Pi 5 wired to 8 PWM servos across 2 gates." },
        { label: "OUTCOME", text: "Working end-to-end physical sorting enclosure demonstrating live CV-driven actuation." }
      ]
    }
  };

  const modal = document.getElementById("case-modal");
  const modalClose = document.getElementById("modal-close");
  const modalTag = document.getElementById("modal-tag");
  const modalTitle = document.getElementById("modal-title");
  const modalSub = document.getElementById("modal-sub");
  const modalCompareTab = document.getElementById("modal-compare-tab");
  const modalMedia = document.getElementById("modal-media-panel");
  const modalChain = document.getElementById("modal-block-chain");
  const modalDetail = document.getElementById("modal-block-detail");
  const modalFacts = document.getElementById("modal-facts");
  const modalLinks = document.getElementById("modal-links");
  const modalTabs = document.querySelectorAll("#modal-tabs .wb-tab");
  const modalPanels = document.querySelectorAll(".modal-panel");

  function setModalTab(name) {
    modalTabs.forEach((t) => t.classList.toggle("active", t.getAttribute("data-mtab") === name));
    modalPanels.forEach((p) => {
      const match = p.getAttribute("data-mpanel") === name;
      p.classList.toggle("active", match);
      p.hidden = !match;
    });
  }

  modalTabs.forEach((t) => t.addEventListener("click", () => setModalTab(t.getAttribute("data-mtab"))));

  function renderDiagramDetail(spec) {
    modalDetail.innerHTML = "";
    const head = document.createElement("div");
    head.className = "inspector-title";
    const s = document.createElement("strong");
    s.textContent = spec.name;
    const m = document.createElement("span");
    m.className = "mono accent-text";
    m.textContent = spec.meta;
    head.append(s, m);
    const p = document.createElement("p");
    p.textContent = spec.body;
    modalDetail.append(head, p);
  }

  let modalCloseTimer = null;
  function openCase(key) {
    const c = CASES[key];
    if (!c || !modal) return;
    clearTimeout(modalCloseTimer);
    modalTag.textContent = c.tag;
    modalTitle.textContent = c.title;
    modalSub.textContent = c.sub;
    modalCompareTab.hidden = !c.hasCompare;

    modalMedia.innerHTML = "";
    const slot = document.createElement("div");
    slot.className = "modal-media-slot";
    if (c.media.ready && c.media.type === "video") {
      slot.innerHTML = `<video controls autoplay muted loop playsinline><source src="${c.media.src}" type="video/mp4" /></video>`;
    } else if (c.media.ready && c.media.type === "img") {
      slot.innerHTML = `<img src="${c.media.src}" alt="${c.title}" />`;
    } else {
      slot.innerHTML = `<span class="mono play-badge">${c.media.badge}</span><p class="placeholder-desc">${c.media.desc}</p><code class="placeholder-path mono">Drop file at: ${c.media.path}</code>`;
    }
    modalMedia.appendChild(slot);

    modalChain.innerHTML = "";
    c.diagram.forEach((blk, idx) => {
      if (idx > 0) {
        const arr = document.createElement("span");
        arr.className = "blk-arrow mono";
        arr.textContent = "\u2192";
        modalChain.appendChild(arr);
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sys-block${idx === 0 ? " active" : ""}`;
      btn.innerHTML = `<span class="blk-tag mono">${blk.tag}</span><strong>${blk.name}</strong><span class="blk-sub mono">${blk.sub}</span>`;
      btn.addEventListener("click", () => {
        modalChain.querySelectorAll(".sys-block").forEach((b) => b.classList.toggle("active", b === btn));
        renderDiagramDetail(blk);
      });
      modalChain.appendChild(btn);
    });
    renderDiagramDetail(c.diagram[0]);

    modalFacts.innerHTML = "";
    c.facts.forEach((f) => {
      const box = document.createElement("div");
      box.className = "fact-box";
      box.innerHTML = `<span class="mono">${f.label}</span><p>${f.text}</p>`;
      modalFacts.appendChild(box);
    });

    if (modalLinks) {
      modalLinks.innerHTML = "";
      if (Array.isArray(c.links) && c.links.length) {
        c.links.forEach((lnk) => {
          const a = document.createElement("a");
          a.href = lnk.url;
          a.target = "_blank";
          a.rel = "noopener";
          a.className = "modal-ext-btn";
          a.textContent = lnk.label;
          modalLinks.appendChild(a);
        });
        modalLinks.hidden = false;
      } else {
        modalLinks.hidden = true;
      }
    }

    setModalTab("media");
    modal.hidden = false;
    document.body.classList.add("modal-open");
    if (reduceMotion) {
      modal.classList.add("is-open");
    } else {
      requestAnimationFrame(() => modal.classList.add("is-open"));
    }
  }

  function closeCase() {
    if (!modal || modal.hidden) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    if (reduceMotion) {
      modal.hidden = true;
      return;
    }
    clearTimeout(modalCloseTimer);
    modalCloseTimer = setTimeout(() => {
      if (!modal.classList.contains("is-open")) modal.hidden = true;
    }, 250);
  }

  document.querySelectorAll("[data-case]").forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      e.stopPropagation();
      openCase(trigger.getAttribute("data-case"));
    });
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCase(trigger.getAttribute("data-case"));
      }
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeCase);
  if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeCase(); });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCase(); });
})();
