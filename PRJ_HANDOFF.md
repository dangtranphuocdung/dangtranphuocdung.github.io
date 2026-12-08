# PROJECT HANDOFF: Andrew Dang (Tran Phuoc Dung Dang) — EE Portfolio

## 1. Repository & Deployment Info
- **Live URL:** `https://github.io`
- **Local Directory:** `~/Downloads/Portfolio`
- **Tech Stack:** Pure static HTML/CSS/JS (`index.html`, `styles.css`, `app.js`) + `<model-viewer>` for 3D GLB assets. No build step required (`python3 -m http.server 8080` for local testing).
- **Git Branches:**
  - `main`: Active production branch (merged from `layout-notebook` and pushed to GitHub Pages).
  - `backup-old-layout`: Snapshot of the previous single-column layout.

## 2. Design System & Architecture ("Interactive Lab Notebook")
- **Layout:** Full-bleed 2-column split on desktop (`36%` sticky left sidebar with Wire-O spine + `64%` scrollable main stage), collapsing cleanly on mobile (`<960px`).
- **Palette ("Drafting Paper & Copper"):** Light mode default (`#F5F3EE` paper grid, `#A93C10` copper accent) + Dark mode toggle (`#0F141E` slate, `#E88D4F` warm amber).
- **Interactive Features:**
  - **Nameplate:** Clickable toggle morphing between `Tran Phuoc Dung Dang` and `Andrew Dang`.
  - **Main Cards (`exp-card` & `proj-card`):** 16:9 media thumbnails (`object-fit: cover` with custom `pos` focal points), domain-context-first summaries, glowing rectangular metric badges (`.metric-glow-pill`), and `Case Study →` triggers.
  - **Click vs. Text Selection UX:** Only `.card-media-16x9` and `.case-btn` open the modal so users can freely highlight/copy text on card bodies without accidental popups.
  - **Case Study Modal (`95vw` × `90vh` workstation):** Left visual stage (`55%`) supports both interactive 3D CAD (`<model-viewer>` with RViz floor grid & `orientation="0deg -90deg 0deg"`) and multi-item media galleries (`object-fit: contain` so vertical phone photos never crop). Right technical pane (`45%`, `17px` body typography) contains `Overview` (narrative story), `System Diagram` (interactive block inspector), and `Before / After` root-cause proof.

## 3. Assets & Current Media State (`assets/` & `PROJECT_MEDIA` in `app.js`)
- `assets/resume.pdf`: Linked in sidebar (`Resume PDF ↗`).
- `assets/ncku-arm.glb`: Active 3D CAD model in NCKU modal (`cad.enabled: true`).
- `assets/ncku-preview.mp4`: File exists in `assets/`, currently `enabled: false` in `app.js` (flip to `true` when ready to publish video).
- `assets/uc-preview.jpg`: Placeholder (`enabled: false` until lab photo is added).
- `assets/mark1-preview.jpg`, `mark1-worn.jpg`, `mark1-video.mp4`, `mark1-team.jpg`: All `enabled: true` in gallery.
- `assets/ecosort-front.jpg`, `ecosort-back.jpg`: Both `enabled: true` in gallery.

## 4. Content & Storytelling Guidelines (Strictly Maintain)
- **Card Fronts (Recruiter 5-Second Scan):** Lead with real-world domain context + core value (e.g., biomedical wet-lab automation cutting vision cost 10×; hardware side-channel security eliminating 88.8 GB RAM bottlenecks), paired with resume-aligned glowing metric pills.
- **Exact Individual Contributions (Honest & Accurate):**
  - **NCKU Robotics Co-op:** Solo end-to-end build (2D webcam + ray-plane geometry, fine-tuned YOLO26-seg, fixed 2.8× vendor URDF wrist-mass error via CAD inertia, 500 Hz CAN control; 92% success across 150+ trials).
  - **UC Side-Channel Security Lab:** Solo bench build (STM32F303 + ChipWhisperer Husky, UART PRNG seed wrappers, NumPy `memmap` streaming for 88.8 GB / 200,500 traces; 16/16 AES-128 keys broken via CPA, TVLA `|t| < 4.5`).
  - **MARK I: KINETIC (Hackathon):** Owned sensor architecture (6-axis IMU + Hall-effect), ergonomic 3-button glove layout, and dual-loop ESP32 firmware (including a 2-hour-pre-deadline GPIO solder + firmware pin-reroute fix); teammates trained the Bi-LSTM gesture model.
  - **ECOSORT (Hackathon):** Owned Raspberry Pi 5 hardware integration and 8-channel PWM servo actuation across 2 sorting gates; teammates built the YOLOv11 vision model.
- **Modal `Overview` Style:** Concise, confident 2–3 paragraph engineering stories (~75–100 words, zero bullet lists, no buzzword walls of text).
- **Workflow Preference:** Always append `"Skip browser QA subagent—I will inspect it directly on localhost"` to coding prompts to save time and tokens.

