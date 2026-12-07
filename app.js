(() => {
  "use strict";

  // Centralized Media & Gallery Config (flip enabled: true or append items to items[] anytime)
  const PROJECT_MEDIA = {
    ncku: {
      cardSlot: "nckuPreview",
      cad: {
        enabled: true,
        src: "assets/ncku-arm.glb",
        caption: "reBot Arm B601-DM 6-DOF URDF CAD — upright Z-up frame over RViz floor grid."
      },
      items: [
        {
          enabled: false,
          type: "video",
          src: "assets/ncku-preview.mp4",
          label: "Demo Video",
          badge: "VIDEO DEMO SLOT",
          caption: "6-DOF arm picking Falcon tubes via 2D ray-plane localization & 4-tier rack extraction."
        }
      ]
    },
    uc: {
      cardSlot: "ucPreview",
      items: [
        {
          enabled: false,
          type: "img",
          src: "assets/uc-preview.jpg",
          label: "Testbench",
          badge: "TESTBENCH PHOTO SLOT",
          alt: "STM32F303 and ChipWhisperer Husky side-channel testbench",
          caption: "STM32F303 target board wired to ChipWhisperer Husky for synchronous 1x power trace capture."
        }
      ]
    },
    mark1: {
      cardSlot: "mark1Preview",
      items: [
        {
          enabled: true,
          type: "img",
          src: "assets/mark1-preview.jpg",
          fit: "cover",
          pos: "center 25%",
          badge: "HARDWARE PHOTO SLOT",
          alt: "MARK I KINETIC wearable ESP32 IMU and Hall-effect controller"
        },
        {
          enabled: true,
          type: "img",
          src: "assets/mark1-worn.jpg",
          badge: "HARDWARE PHOTO SLOT",
          alt: "MARK I KINETIC wearable ESP32 IMU and Hall-effect controller"
        },
        {
          enabled: true,
          type: "video",
          src: "assets/mark1-video.mp4",
        },
        {
          enabled: true,
          type: "img",
          src: "assets/mark1-team.jpg",
          alt: "MARK I KINETIC team at RevolutionUC"
        }
      ]
    },
    ecosort: {
      cardSlot: "ecosortPreview",
      items: [
        {
          enabled: true,
          type: "img",
          src: "assets/ecosort-front.jpg",
          badge: "HARDWARE PHOTO SLOT",
          alt: "ECOSORT Raspberry Pi 5 and 8-servo waste sorting enclosure",
        },
        {
          enabled: true,
          type: "img",
          src: "assets/ecosort-back.jpg",
          alt: "MARK I KINETIC team at RevolutionUC"
        }
      ]
    }
  };

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const themeLabel = document.getElementById("theme-label");
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      applyTheme((root.getAttribute("data-theme") || "light") === "dark" ? "light" : "dark");
    });
  }

    // 2. Hydrate 16:9 card previews when real assets are enabled
  const CARD_SLOTS = Object.values(PROJECT_MEDIA).reduce((acc, proj) => {
    if (proj.cardSlot) {
      const firstReady = (proj.items || []).find((item) => item.enabled);
      if (firstReady) acc[proj.cardSlot] = firstReady;
    }
    return acc;
  }, {});

  document.querySelectorAll("[data-preview-slot]").forEach((slotEl) => {
    const key = slotEl.getAttribute("data-preview-slot");
    const cfg = CARD_SLOTS[key];
    if (!cfg) return;
    slotEl.innerHTML = "";
    if (cfg.type === "video") {
      slotEl.innerHTML = `<video class="${cfg.fit === "cover" ? "fit-cover" : ""}" style="object-position: ${cfg.pos || "center center"}" autoplay muted loop playsinline preload="metadata"><source src="${cfg.src}" type="video/mp4" /></video>`;
    } else {
      slotEl.innerHTML = `<img class="${cfg.fit === "cover" ? "fit-cover" : ""}" style="object-position: ${cfg.pos || "center center"}" src="${cfg.src}" alt="${cfg.alt || ""}" />`;
    }
  });


  // 3. IntersectionObserver Scroll-Spy for Sidebar Navigation
  const spyLinks = Array.from(document.querySelectorAll(".spy-link"));
  const spySections = spyLinks
    .map((a) => document.getElementById(a.getAttribute("data-spy")))
    .filter(Boolean);

  function setActiveSpy(id) {
    spyLinks.forEach((a) => {
      const match = a.getAttribute("data-spy") === id;
      a.classList.toggle("active", match);
      a.setAttribute("aria-current", match ? "true" : "false");
    });
  }

  if ("IntersectionObserver" in window && spySections.length) {
    const visibleRatios = new Map();
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        // Pick section with highest visibility, or fallback to bottom check
        let bestId = null;
        let bestRatio = 0;
        spySections.forEach((sec) => {
          const r = visibleRatios.get(sec.id) || 0;
          if (r > bestRatio) {
            bestRatio = r;
            bestId = sec.id;
          }
        });
        if (bestId) setActiveSpy(bestId);
      },
      { threshold: [0.15, 0.35, 0.6], rootMargin: "-12% 0px -35% 0px" }
    );
    spySections.forEach((sec) => spyObserver.observe(sec));

    window.addEventListener(
      "scroll",
      () => {
        const doc = document.documentElement;
        if (window.scrollY + window.innerHeight >= doc.scrollHeight - 24) {
          setActiveSpy(spySections[spySections.length - 1].id);
        } else if (window.scrollY < 40) {
          setActiveSpy(spySections[0].id);
        }
      },
      { passive: true }
    );
  }

  spyLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("data-spy");
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      setActiveSpy(id);
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });

  // Smooth scroll for KPI links
  document.querySelectorAll('.kpi-card[href^="#"]').forEach((card) => {
    card.addEventListener("click", (e) => {
      const id = card.getAttribute("href").slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });

  // 4. Copy Email + Toast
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

  // 5. Inline Interactive Pipeline Tabs inside Experience Cards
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

  // 6. Case Study Data & Modal (Hidden by default until clicked)
  const CASES = {
    ncku: {
      tag: "ROBOTICS CO-OP · NCKU",
      title: "6-DOF Monocular Pick-and-Place & Rack Automation",
      sub: "National Cheng Kung University · Aug 2026 – Present",
      hasCompare: true,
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
  const modalVisualBar = document.getElementById("modal-visual-bar");
  const modalVisualHint = document.getElementById("modal-visual-hint");
  const modalVisualBtns = document.querySelectorAll("#modal-visual-bar [data-vmode]");
  const modalMedia = document.getElementById("modal-media-panel");
  const modalCaption = document.getElementById("modal-media-caption");
  const modalGalleryControls = document.getElementById("modal-gallery-controls");
  const modalGalleryThumbs = document.getElementById("modal-gallery-thumbs");
  const galleryPrevBtn = document.getElementById("gallery-prev-btn");
  const galleryNextBtn = document.getElementById("gallery-next-btn");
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

  let activeKey = null;
  let activeVisualMode = "gallery";
  let activeMediaIndex = 0;

  function renderVisualStage() {
    if (!modalMedia || !activeKey) return;
    const mediaCfg = PROJECT_MEDIA[activeKey] || { items: [] };
    const items = mediaCfg.items || [];
    const hasCad = Boolean(mediaCfg.cad && mediaCfg.cad.enabled);

    modalMedia.innerHTML = "";
    const slot = document.createElement("div");
    slot.className = "modal-media-slot";

    if (hasCad && activeVisualMode === "cad") {
      slot.classList.add("is-cad");
      slot.innerHTML = `
        <div class="rviz-triad mono" aria-hidden="true">
          <span class="axis-x">X</span> &middot;
          <span class="axis-y">Y</span> &middot;
          <span class="axis-z">Z</span>
          <span class="axis-frame">BASE_FRAME</span>
        </div>
        <div class="rviz-grid-floor" aria-hidden="true"></div>
        <model-viewer
          src="${mediaCfg.cad.src}"
          alt="${CASES[activeKey].title} 3D CAD"
          orientation="0deg 0deg 0deg"
          camera-orbit="35deg 72deg 110%"
          camera-controls
          touch-action="pan-y"
          auto-rotate
          shadow-intensity="1"
          style="width: 100%; height: 100%;"></model-viewer>
      `;
      if (modalCaption) modalCaption.textContent = mediaCfg.cad.caption || "";
      if (modalVisualHint) modalVisualHint.textContent = "Drag to orbit \u00B7 Scroll to zoom";
      if (modalGalleryControls) modalGalleryControls.hidden = true;
    } else {
      const safeIndex = items.length ? ((activeMediaIndex % items.length) + items.length) % items.length : 0;
      activeMediaIndex = safeIndex;
      const item = items[safeIndex];
      if (item && item.enabled && item.type === "video") {
        slot.classList.add("is-filled");
        slot.innerHTML = `<video controls autoplay muted loop playsinline><source src="${item.src}" type="video/mp4" /></video>`;
      } else if (item && item.enabled && item.type === "img") {
        slot.classList.add("is-filled");
        slot.innerHTML = `<img src="${item.src}" alt="${item.alt || CASES[activeKey].title}" />`;
      } else if (item) {
        slot.innerHTML = `<span class="mono play-badge">${item.badge || "MEDIA SLOT"}</span><p class="placeholder-desc">${item.caption || ""}</p><code class="placeholder-path mono">Drop file at: ${item.src}</code>`;
      }

      if (modalCaption) modalCaption.textContent = item ? item.caption || "" : "";
      if (modalVisualHint) modalVisualHint.textContent = items.length > 1 ? "\u2190 / \u2192 keys to flip" : "";

      if (modalGalleryControls && modalGalleryThumbs) {
        modalGalleryThumbs.innerHTML = "";
        if (items.length <= 1) {
          modalGalleryControls.hidden = true;
        } else {
          items.forEach((it, idx) => {
            const pill = document.createElement("button");
            pill.type = "button";
            pill.className = `wb-tab${idx === safeIndex ? " active" : ""}`;
            pill.textContent = it.label || `Media ${idx + 1}`;
            pill.addEventListener("click", () => {
              activeMediaIndex = idx;
              renderVisualStage();
            });
            modalGalleryThumbs.appendChild(pill);
          });
          modalGalleryControls.hidden = false;
        }
      }
    }

    modalMedia.appendChild(slot);
  }

  function stepGallery(delta) {
    if (!activeKey) return;
    const mediaCfg = PROJECT_MEDIA[activeKey];
    if (!mediaCfg || !mediaCfg.items || mediaCfg.items.length <= 1) return;
    if (mediaCfg.cad && mediaCfg.cad.enabled && activeVisualMode === "cad") return;
    activeMediaIndex = (activeMediaIndex + delta + mediaCfg.items.length) % mediaCfg.items.length;
    renderVisualStage();
  }

  if (galleryPrevBtn) galleryPrevBtn.addEventListener("click", () => stepGallery(-1));
  if (galleryNextBtn) galleryNextBtn.addEventListener("click", () => stepGallery(1));

  modalVisualBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!activeKey) return;
      activeVisualMode = btn.getAttribute("data-vmode") || "gallery";
      modalVisualBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderVisualStage();
    });
  });

  let modalCloseTimer = null;
  function openCase(key) {
    const c = CASES[key];
    if (!c || !modal) return;
    const mediaCfg = PROJECT_MEDIA[key] || { items: [] };
    const hasCad = Boolean(mediaCfg.cad && mediaCfg.cad.enabled);

    activeKey = key;
    activeMediaIndex = 0;
    activeVisualMode = hasCad ? "cad" : "gallery";

    clearTimeout(modalCloseTimer);
    modalTag.textContent = c.tag;
    modalTitle.textContent = c.title;
    modalSub.textContent = c.sub;
    modalCompareTab.hidden = !c.hasCompare;

    if (modalVisualBar) {
      modalVisualBar.hidden = !hasCad;
      modalVisualBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-vmode") === activeVisualMode));
    }
    renderVisualStage();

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

    setModalTab("overview");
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
    }, 200);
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
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCase();
    } else if (modal && !modal.hidden && e.key === "ArrowLeft") {
      stepGallery(-1);
    } else if (modal && !modal.hidden && e.key === "ArrowRight") {
      stepGallery(1);
    }
  });

  // Natural Nameplate with Smooth Masked Slide-Roll (Tran Phuoc Dung Dang <-> Andrew Dang)
  const nameplate = document.getElementById("hero-nameplate");
  const nameplateText = document.getElementById("nameplate-text");
  if (nameplate && nameplateText) {
    let showingAndrew = false;
    let rollTimer = null;
    nameplate.addEventListener("click", () => {
      showingAndrew = !showingAndrew;
      const nextName = showingAndrew ? "Andrew Dang" : "Tran Phuoc Dung Dang";
      if (reduceMotion) {
        nameplateText.textContent = nextName;
        return;
      }
      clearTimeout(rollTimer);
      nameplateText.classList.add("is-leaving");
      rollTimer = setTimeout(() => {
        nameplateText.textContent = nextName;
        nameplateText.classList.remove("is-leaving");
        nameplateText.classList.add("is-entering");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            nameplateText.classList.remove("is-entering");
          });
        });
      }, 220);
    });
  }
})();
