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
          enabled: true,
          type: "img",
          src: "assets/ncku-workplace.jpg",
          fit: "cover",
          label: "Workspace",
          alt: "NCKU 6-DOF robot arm workstation and multi-tier lab racks",
        },
        {
          enabled: true,
          type: "video",
          src: "assets/ncku/ncku-falcontube.mp4",
          label: "Falcon Tube Pick",
        },
        {
          enabled: true,
          type: "video",
          src: "assets/ncku/ncku-petridish.mp4",
          label: "Petri Dish Rack",
        },
        {
          enabled: true,
          type: "img",
          src: "assets/ncku/lab_team.jpg",
          fit: "cover",
          label: "Lab Team",
          alt: "NCKU Mechanobiosystems Lab team",
        }
      ]
    },
    uc: {
      cardSlot: "ucPreview",
      items: [
        {
          enabled: true,
          type: "img",
          src: "assets/uc/uc_setupboard.jpg",
          fit: "cover",
          label: "Setup Board",
          alt: "UC side-channel security lab measurement setup board",
        },
        {
          enabled: true,
          type: "img",
          src: "assets/uc/uc_marked_trace_mlkem.png",
          label: "ML-KEM Trace",
          alt: "Marked power trace of ML-KEM execution",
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
          alt: "ECOSORT rear wiring and 8 PWM servo setup"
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
      story: [
        "Instead of mounting an expensive RGB-D depth sensor on a budget 6-DOF arm, I built the perception stack around a fixed-focus 2D webcam and ray-plane geometry&mdash;cutting sensor cost by roughly <strong>10&times;</strong>.",
        "At full reach, the low-cost actuators suffered from wrist drift and uncompensated gravity. Auditing the vendor&rsquo;s URDF against CAD exposed a <strong>2.8&times; wrist mass error</strong>, which I fixed alongside PID tuning and a hybrid vertical lift step.",
        "The arm now hits <strong>91.8% accuracy across 147 Falcon tube trials</strong>, with end-to-end multi-tier Petri dish removal working and undergoing further grasp-variation testing."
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
      story: [
        "Profiling post-quantum <strong>ML-KEM-512</strong> on an STM32F303 required capturing up to <strong>3 million clock cycles</strong> per run, generating <strong>88.8 GB</strong> of power traces that quickly overwhelmed standard workstation RAM.",
        "To keep capture and analysis deterministic, I wrote UART PRNG seed wrappers on the target and built an out-of-core, disk-mapped (<code>memmap</code>) pipeline&mdash;recovering <strong>16/16 AES-128 key bytes</strong> within 50k traces via CPA and validating masked crypto via TVLA (<strong>|t| &lt; 4.5</strong>)."
      ]
    },
    mark1: {
      tag: "REVOLUTIONUC · 1ST / 60+ · SYSTEM DESIGN & FIRMWARE",
      title: "MARK I: KINETIC — Wearable 3D Gesture Controller",
      sub: "24-Hour Hackathon Build · Mar 2026",
      hasCompare: false,
      links: [
        { label: "Devpost Submission ↗", url: "https://devpost.com/software/mark-i-kinetic" },
        { label: "GitHub Repository ↗", url: "https://github.com/andrew-dang045/MARK-1-KINETIC" }
      ],
      diagram: [
        { k: "imu", tag: "SENSOR", name: "MPU6050 + Hall", sub: "6-Axis + Mag", meta: "Kalman / EMA Drift Filter", body: "Led sensor architecture fusing a 6-axis IMU with a Linear Hall Effect sensor for drift-free cursor & in-air zoom." },
        { k: "esp", tag: "FIRMWARE", name: "ESP32 Dual-Loop", sub: "Real-Time", meta: "Concurrent Cursor + Swipe", body: "Built dual-loop ESP32 firmware running HID mouse emulation and motion telemetry streaming to our team's model." },
        { k: "lstm", tag: "TEAM ML", name: "Bi-LSTM", sub: ">90% Acc", meta: "~100 3D Trajectories", body: "Team-trained sequence classifier consuming live ESP32 motion streams to recognize 4 air-drawn characters at >90% accuracy." }
      ],
      story: [
        "Inspired by Iron Man&rsquo;s spatial interfaces to free speakers from basic clickers, I led the wearable hardware design and ESP32 firmware&mdash;pairing a 6-axis IMU and Linear Hall-effect sensor with an ergonomic 3-button glove layout that streams real-time motion data to our team&rsquo;s Bi-LSTM gesture model.",
        "Two hours before the hackathon deadline, after the makerspace had closed, a critical GPIO solder joint broke. We borrowed a portable iron from a neighboring team for a quick patch while rerouting the pin logic in firmware to protect the board.",
        "The build won <strong>1st Place Best Hardware Hack (60+ teams)</strong> with <strong>&gt;90% character accuracy</strong>."
      ]
    },
    ecosort: {
      tag: "MAKEUC · 24H BUILD · EMBEDDED & ACTUATION INTEGRATION",
      title: "ECOSORT — Automated Waste Sorting Enclosure",
      sub: "24-Hour Hackathon Build · Nov 2025",
      hasCompare: false,
      links: [
        { label: "Devpost Submission ↗", url: "https://devpost.com/software/ecosort-1exsmy" },
        { label: "GitHub Repository ↗", url: "https://github.com/Rie109/Hackathon" }
      ],
      diagram: [
        { k: "cam", tag: "TEAM ML", name: "Arducam + YOLOv11", sub: "2-Class", meta: "Landfill vs. Recyclable", body: "Teammates built the real-time edge YOLOv11 classification model running on Raspberry Pi 5." },
        { k: "gpio", tag: "ACTUATION", name: "8 PWM Servos", sub: "2 Gates", meta: "Python GPIO + Breadboard", body: "Owned Raspberry Pi 5 hardware integration, wiring, and 8-channel PWM servo actuation across two physical sorting gates." }
      ],
      story: [
        "At MakeUC, we built an autonomous waste-sorting enclosure in 24 hours; I owned the <strong>Raspberry Pi 5 hardware integration, wiring, and 8-channel PWM servo actuation</strong> across two physical sorting gates, interfacing directly with a live <strong>YOLOv11</strong> vision model.",
        "Integrating live edge vision directly with physical hardware exposed the timing gap between fast software inference and micro-servo response speeds under load&mdash;validating our end-to-end edge-AI pipeline while informing V2 upgrades to higher-torque servos and dedicated power rails."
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
  const modalStory = document.getElementById("modal-story");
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
          orientation="0deg -90deg 0deg"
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

    if (modalStory) {
      modalStory.innerHTML = "";
      (c.story || []).forEach((html) => {
        const p = document.createElement("p");
        p.innerHTML = html;
        modalStory.appendChild(p);
      });
    }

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

  document
    .querySelectorAll("article[data-case] .card-media-16x9, article[data-case] .case-btn, article[data-case] .open-link")
    .forEach((trigger) => {
      const openParentCase = () => {
        const card = trigger.closest("article[data-case]");
        if (card) openCase(card.getAttribute("data-case"));
      };
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        openParentCase();
      });
      trigger.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openParentCase();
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
