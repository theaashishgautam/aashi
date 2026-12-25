# aashi — Personal Exam & Command OS Setup Guide

`aashi` is a unified, always-running personal assistant & exam-intelligence OS that ships from one codebase to:
1. **Always-Running Windows Desktop App (`.exe`)** — auto-starts on Windows boot, lives quietly in the System Tray 24/7, pulls **live exam-filtered news across the web** with zero CORS blocks, fires native Windows toast notifications, and summons over any app with **`Ctrl + Shift + A`**.
2. **Native Android App (`.apk`)** — powered by Capacitor with native Android HTTP (zero CORS live news), native `LocalNotifications` alarms (survives screen lock), and Firebase Cloud Messaging (`PushNotifications`).
3. **Free-Tier Cloud Brain** — Google Gemini API (mode-aware strict AI Mentor) + Supabase (real-time Windows ↔ Android sync + 24/7 scheduled push Edge Function).

---

## Included Exam Modes & Modules

Switch anytime between **CDS**, **AFCAT**, **CAPF (AC)**, **UPSC CSE**, **SSC (CGL/CHSL/CPO)**, **NDA**, **Banking/RBI**, and **Placements (Tech/DSA)** — or combine multiple modes:

- **Exam Intel Feed:** Live RSS/web news curated specifically for your active modes (Defence/DRDO/IAF/Navy/Exercises for CDS & AFCAT; Polity/SC/IR/Economy for UPSC & CAPF; One-Liners/Awards/Schemes for SSC) + daily rotating Defence Hardware, Past Battle, SSB Lecturette, and Static GK capsules + Revision Bookmarks.
- **Knowledge Vault:** Built-in searchable encyclopedia covering Fighter Jets & Aircraft, Missiles & Air Defence, Navy Ships & Submarines, Past Battles (1947–1999 Kargil), Tri-Service Equivalent Ranks, All 18 Military Commands & HQs, Gallantry Medals (Order of Precedence), Joint Military Exercises, CAPF Forces, UPSC Polity/IR, SSC Static GK, RBI Tools, and Core CS.
- **Practice Arena:** 3-Minute SSB/AFSB Lecturette Podium (real 3:00 timer + 2:30 warning bell + hideable blueprints), CAPF Paper-II & UPSC Mains 15-min Writing Desk (with word count + AI grading), and Exam-filtered Daily MCQs with instant explanations.
- **Command Centre, aashi AI Mentor, 2027 Roadmap, Accountability Audit & Always-Running Schedules.**

---

## 1. Run `aashi` on Your Windows Laptop Right Now

Open PowerShell in `C:\Users\KIIT\.gemini\antigravity\scratch\aashi`:

```powershell
# Launch the always-running Windows Tray App
npm.cmd run electron:start
```

- Press **`Ctrl + Shift + A`** anywhere on Windows to summon `aashi` instantly.
- Closing the window keeps `aashi` running in your **Windows System Tray** (bottom-right taskbar).

### Build an Installable Windows `.exe` / Portable App
```powershell
npm.cmd run build:win
```
Your installer and portable `.exe` will appear inside `release/`.

---

## 2. Connect Your Free Gemini AI Brain (2 Minutes)

1. Get a free API key at [Google AI Studio](https://aistudio.google.com/apikey).
2. Open `aashi` → **Settings** → **AI Mentor Brain** → paste your key (`gemini-2.5-flash`).

---

## 3. Connect Free Cross-Device Sync (Windows ↔ Android) via Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste `supabase/schema.sql`, and click **Run**.
3. Copy your **Project URL** and **anon public key** into `aashi` → **Settings → Cross-Device Cloud Sync** on both your laptop and Android phone using the same **Personal Sync Key**.

---

## 4. Build & Install the Native Android App (`.apk`)

### Option A — Cloud Build via GitHub Actions (No Android Studio Needed)
1. Push this folder to a private GitHub repo.
2. Open **Actions → Build aashi Android APK → Run workflow**.
3. Download `aashi-android-debug-apk`, copy `app-debug.apk` to your Android phone, and install.

### Option B — Local Build with Android Studio
```powershell
npm.cmd run android:init
npm.cmd run android:open
```
Then click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
