# Andrew Dang — EE Portfolio

Clean, static single-page portfolio styled with the eye-friendly **Drafting Paper & Copper** palette (`light` default + `dark` toggle).

## How to Add Your Media & Resume

1. Drop your files directly into `assets/`:
   - `assets/resume.pdf` — Your 1-page LaTeX resume PDF
   - `assets/ncku-preview.mp4` — 16:9 clip of the 6-DOF robot arm picking tubes/racks (720p H.264, <8 MB)
   - `assets/uc-preview.jpg` — 16:9 photo of the STM32F303 + ChipWhisperer Husky bench
   - `assets/mark1-preview.mp4` — 16:9 demo clip of MARK I: KINETIC
   - `assets/ecosort-preview.jpg` — 16:9 photo of the ECOSORT Raspberry Pi 5 + 8-servo build
2. In `app.js`, set `enabled: true` inside `AVAILABLE_MEDIA` for each added file (this prevents 404 console noise before files are added).

## Local Preview

```bash
python3 -m http.server 8080
```
Open `http://localhost:8080`.
