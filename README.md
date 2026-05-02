# Salesforce Developer Portfolio — Documentation

A lightweight, modern, single-JSON-driven React portfolio with light/dark Salesforce theming, mobile responsiveness, and a built-in admin panel (password + Google Sign-In) for editing content directly from the browser.

---

## 📑 Table of Contents

1. [Overview](#1-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Structure](#3-project-structure)
4. [Getting Started](#4-getting-started)
5. [Editing Content](#5-editing-content)
6. [Admin Panel — Full Guide](#6-admin-panel--full-guide)
7. [Google Sign-In Setup](#7-google-sign-in-setup)
8. [Theming](#8-theming)
9. [Deployment](#9-deployment)
10. [Persisting Edits to All Visitors](#10-persisting-edits-to-all-visitors)
11. [Component Reference](#11-component-reference)
12. [Data Schema (`portfolio.json`)](#12-data-schema-portfoliojson)
13. [Security Notes](#13-security-notes)
14. [Troubleshooting](#14-troubleshooting)
15. [Roadmap / Ideas](#15-roadmap--ideas)

---

## 1. Overview

This portfolio is a **zero-build** React site. There is no `npm install`, no bundler, no Node.js requirement. It runs entirely from static files using:

- React + ReactDOM via CDN
- Babel Standalone for in-browser JSX transpilation
- A single `data/portfolio.json` file as the content source
- A client-side admin panel that lets you edit content (with password OR Google Sign-In) and reflects changes instantly

It mirrors the design of the reference site [codewasim.github.io/portfolio](https://codewasim.github.io/portfolio/).

---

## 2. Tech Stack

| Layer       | Technology                                  |
| ----------- | ------------------------------------------- |
| Framework   | React 18 (UMD CDN)                          |
| Transpiler  | Babel Standalone                            |
| Styling     | Plain CSS with custom properties (tokens)   |
| Fonts       | Inter + JetBrains Mono (Google Fonts)       |
| Auth        | Google Identity Services (JWT) + DJB2-hashed password fallback |
| Storage     | `localStorage` (overrides) + `sessionStorage` (login session) |
| Build       | **None** — static files                     |

---

## 3. Project Structure

```
MyPortfolio/
├── index.html                    # Entry point — loads CDNs and components
├── data/
│   └── portfolio.json            # Single source of truth for content
├── styles/
│   ├── main.css                  # Theme tokens + all section styles
│   └── admin.css                 # Admin panel styles
└── components/
    ├── SectionHeading.jsx        # `Section_Name__c` heading + gradient underline
    ├── ThemeToggle.jsx           # Floating sun/moon button
    ├── Navbar.jsx                # Sticky nav with mobile hamburger
    ├── About.jsx                 # Photo + contact + summary
    ├── Experience.jsx            # Toast-style experience cards
    ├── Projects.jsx              # Client project cards
    ├── Skills.jsx                # Skill category grid
    ├── Education.jsx             # Education cards
    ├── Certifications.jsx        # Trailhead-style cert badges
    ├── Footer.jsx                # Copyright footer
    ├── AdminPanel.jsx            # 🆕 Login + content editor + Google Sign-In
    └── App.jsx                   # Root component, manages state + theme
```

> ⚠️ Component load order in [index.html](index.html) matters — `App.jsx` must be last because it consumes the others via `window.<ComponentName>`.

---

## 4. Getting Started

### Prerequisites

- VS Code (or any editor)
- The **Live Server** extension (or any local HTTP server) — required because `fetch("./data/portfolio.json")` does **not** work via `file://`

### Run locally

1. Open the `MyPortfolio` folder in VS Code.
2. Right-click [index.html](index.html) → **Open with Live Server**.
3. Browser opens at something like `http://127.0.0.1:5500/index.html`.

That's it — no install, no build.

---

## 5. Editing Content

You have **two ways** to edit the portfolio:

### Option A — Edit `portfolio.json` directly

Open [data/portfolio.json](data/portfolio.json), change values, save, refresh the browser. Best for bulk edits or version control.

### Option B — Use the in-browser Admin Panel

1. Click the ✏️ **pencil icon** at the bottom-right of the site, **or** press `Ctrl + Shift + E`.
2. Sign in (default password `admin123`, or via Google if configured).
3. Edit any field — changes save to `localStorage` and reflect instantly.
4. Click **Export JSON** to download the updated `portfolio.json` and commit it to your repo so all visitors see the changes.

---

## 6. Admin Panel — Full Guide

### Access

| Method            | How                                          |
| ----------------- | -------------------------------------------- |
| Floating button   | Pencil icon at bottom-right                  |
| Keyboard shortcut | `Ctrl + Shift + E`                           |

### Tabs

| Tab                | What you can edit                                                   |
| ------------------ | ------------------------------------------------------------------- |
| Personal           | Name, title, tagline, photo URL, summary, contact info, resume URL  |
| Experience         | Add/remove jobs, edit title, company, duration, responsibilities    |
| Projects           | Client project cards with tech, achievements, challenges            |
| Personal Projects  | Side projects with demo / code links                                |
| Skills             | Skill categories, icon, list of skills                              |
| Education          | Degrees, institutions, durations, grades                            |
| Certifications     | Name, issuer, date, badge image URL, fallback initials              |
| Settings           | Change password, configure Google Sign-In                           |

### Footer Actions

| Button             | Effect                                                                     |
| ------------------ | -------------------------------------------------------------------------- |
| **Save & Publish** | Writes draft to `localStorage` → site updates instantly in this browser    |
| **Export JSON**    | Downloads updated `portfolio.json` (commit to repo for global persistence) |
| **Reset**          | Clears local edits → reloads original `portfolio.json` from disk           |
| **Logout**         | Ends admin session                                                         |

### How saves work

1. Admin edits → `setDraft()` updates an in-memory copy
2. **Save & Publish** → `localStorage["portfolio-data"] = JSON.stringify(draft)`
3. App's `loadData()` checks `localStorage` **first**; if found, uses that override instead of the file
4. **Export JSON** serializes the same draft into a downloaded file

### Storage keys

| Key                        | Scope            | Purpose                                  |
| -------------------------- | ---------------- | ---------------------------------------- |
| `portfolio-data`           | localStorage     | Edited JSON override                     |
| `portfolio-theme`          | localStorage     | `light` or `dark`                        |
| `portfolio-admin-pwd`      | localStorage     | DJB2-hashed admin password               |
| `portfolio-google-cfg`     | localStorage     | `{ clientId, allowedEmails }`            |
| `portfolio-admin-session`  | sessionStorage   | `"1"` while logged in                    |
| `portfolio-google-user`    | sessionStorage   | Signed-in Google email (display only)    |

---

## 7. Google Sign-In Setup

### Step 1 — Create a Google OAuth Client ID

1. Open [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create or select a project.
3. Click **Create Credentials → OAuth Client ID**.
4. Application type: **Web application**.
5. Under **Authorized JavaScript origins**, add every URL where the site will run:
   - `http://127.0.0.1:5500` (VS Code Live Server)
   - `http://localhost:5500`
   - Production: e.g. `https://yourname.github.io`
6. Click **Create** and copy the **Client ID** (`xxxxx.apps.googleusercontent.com`).

> 💡 You do **not** need to add a Client Secret. Google Identity Services for the web uses the Client ID alone.

### Step 2 — Configure inside the portfolio

1. Open admin (pencil or `Ctrl+Shift+E`) → log in with the password.
2. Go to **Settings → Google Sign-In**.
3. Paste your **Client ID**.
4. Add **Allowed Emails** (one per line) — only these Gmail addresses can sign in.
5. Click **Save Google Config**.

### Step 3 — Use Google Sign-In

1. Click **Logout** (or close & reopen admin).
2. The login screen now shows a **Google / Password** toggle.
3. Click the official Google button → pick your account → if email is in the allowed list, you're in. Otherwise: `<email> is not authorized`.

### How it works under the hood

| Step | What happens                                                                 |
| ---- | ---------------------------------------------------------------------------- |
| 1    | `https://accounts.google.com/gsi/client` script loads on demand              |
| 2    | `google.accounts.id.initialize({ client_id, callback })`                     |
| 3    | User clicks Google button → Google handles auth in its own iframe            |
| 4    | Google calls our callback with a signed JWT (`credential`)                   |
| 5    | We decode the JWT payload (`atob` of the middle segment)                     |
| 6    | We check `email_verified === true` AND `email` is in the allowed list        |
| 7    | If passing, we set `sessionStorage` keys → admin panel opens                 |

---

## 8. Theming

### Light / Dark Toggle

The floating sun/moon button (bottom-right) toggles the theme. Choice persists via `localStorage["portfolio-theme"]`. A pre-paint `<script>` in `<head>` reads the saved theme and sets `<html data-theme="...">` before render — no flash.

### Salesforce Color Tokens (in [styles/main.css](styles/main.css))

| Token            | Light                                       | Purpose                          |
| ---------------- | ------------------------------------------- | -------------------------------- |
| `--sf-blue`      | `#00A1E0`                                   | Primary Salesforce Cloud Blue    |
| `--sf-purple`    | `#6452E9`                                   | Gradient end (used in underlines) |
| `--sf-orange`    | `#FE9339`                                   | Challenge / warning accents      |
| `--sf-green`     | `#04844B`                                   | Achievement / success accents    |
| `--sf-navy`      | `#032d60`                                   | Headings background              |

Section headings use the Salesforce API field-name format (e.g. `About_Me__c`) in **JetBrains Mono**, with a 2px `linear-gradient(90deg, #00A1E0, #6452E9)` underline.

---

## 9. Deployment

Because the site is fully static, you can host it anywhere:

### GitHub Pages

```powershell
cd C:\Users\2848725\Documents\MyPortfolio
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/<your-username>/portfolio.git
git push -u origin main
```

Then in GitHub → **Settings → Pages → Source: `main` / root** → save. Site goes live at `https://<your-username>.github.io/portfolio/`.

### Other options

- **Netlify** — drag-and-drop the folder at [app.netlify.com/drop](https://app.netlify.com/drop)
- **Vercel** — `vercel deploy` from the folder
- **Any static host** — copy files to web root

> Remember to add your production URL to the **Authorized JavaScript origins** in Google Cloud Console.

---

## 10. Persisting Edits to All Visitors

The admin panel saves changes to **your browser's localStorage** — they only show to you. To make changes visible to **every visitor**, follow this loop:

```
┌──────────────┐    ┌──────────┐    ┌──────────┐    ┌─────────┐
│ Edit in admin│ →  │ Save &   │ →  │ Export   │ →  │ Replace │
│              │    │ Publish  │    │ JSON     │    │ file in │
│              │    │ (local)  │    │ (downl.) │    │ repo    │
└──────────────┘    └──────────┘    └──────────┘    └────┬────┘
                                                         ▼
                                                   ┌──────────┐
                                                   │ git push │
                                                   │ → live   │
                                                   └──────────┘
```

1. Edit and click **Save & Publish** (changes show locally).
2. Click **Export JSON** → downloads `portfolio.json`.
3. Replace `data/portfolio.json` in your project folder with the downloaded file.
4. Commit and push:
   ```powershell
   git add data/portfolio.json
   git commit -m "Update portfolio content"
   git push
   ```
5. Once deployed, all visitors see the new content. Tell yourself or your visitors to click **Reset** in admin (or clear `localStorage["portfolio-data"]`) so the freshly-deployed file takes precedence.

---

## 11. Component Reference

| Component              | Props                          | Renders                                                          |
| ---------------------- | ------------------------------ | ---------------------------------------------------------------- |
| `SectionHeading`       | `field`, `subtitle?`           | `<h2>field</h2>` + gradient underline + optional subtitle        |
| `ThemeToggle`          | `theme`, `toggleTheme`         | Fixed bottom-right sun/moon button                               |
| `Navbar`               | —                              | Sticky nav with hamburger, scrolled state                        |
| `About`                | `personal`                     | Photo + contact card + summary + CTA buttons                     |
| `Experience`           | `experience` (array)           | Toast-style cards with responsibilities                          |
| `Projects`             | `projects` (array)             | Cards with tech pills, achievements (green), challenges (orange) |
| `Skills`               | `skills` (array)               | Grid of skill categories with icon + pills                       |
| `Education`            | `education` (array)            | Purple-accented education cards                                  |
| `Certifications`       | `certifications` (array)       | Hexagonal Trailhead-style badges with `<img>` + initials fallback |
| `Footer`               | `name`                         | Copyright with current year                                      |
| `AdminLauncher`        | `data`, `onSave`, `onReset`    | Floating ✏️ button + login + AdminPanel                          |
| `AdminLogin`           | `onLogin`, `onClose`           | Google + password dual-mode login                                |
| `AdminPanel`           | `data`, `onSave`, `onReset`, `onClose` | Tabbed editor with save/export/reset                     |

All components attach to `window` (e.g. `window.About`) since Babel Standalone does not support ES modules.

---

## 12. Data Schema (`portfolio.json`)

```jsonc
{
  "personal": {
    "name": "string",
    "title": "string",
    "tagline": "string",
    "photo": "url",
    "summary": "string",
    "experienceYears": "string",
    "location": "string",
    "email": "string",
    "phone": "string",
    "linkedin": "username",
    "github": "username",
    "trailhead": "username",
    "resume": "url"
  },
  "experience": [
    {
      "title": "string",
      "company": "string",
      "location": "string",
      "duration": "string",
      "responsibilities": ["string"]
    }
  ],
  "projects": [
    {
      "name": "string",
      "domain": "string",
      "role": "string",
      "duration": "string",
      "description": "string",
      "tech": ["string"],
      "responsibilities": ["string"],
      "achievements": ["string"],
      "challenges": ["string"]
    }
  ],
  "personalProjects": [
    {
      "name": "string",
      "description": "string",
      "tech": ["string"],
      "demo": "url",
      "code": "url"
    }
  ],
  "skills": [
    {
      "category": "string",
      "icon": "code | settings | link | tools | cloud",
      "items": ["string"]
    }
  ],
  "education": [
    { "degree": "string", "institution": "string", "duration": "string", "grade": "string" }
  ],
  "certifications": [
    {
      "name": "string",
      "issuer": "string",
      "date": "string",
      "badge": "url",          // optional — falls back to initials hex
      "initials": "string"     // 2-3 letters shown if badge missing/broken
    }
  ]
}
```

---

## 13. Security Notes

This is a **static site with client-side auth**. Be honest with yourself about its security model:

| Concern                         | Reality                                                                  |
| ------------------------------- | ------------------------------------------------------------------------ |
| Password storage                | DJB2 hash in `localStorage` — obfuscation, not real protection           |
| JWT signature verification      | Not done locally (would need Google's public keys + a backend)           |
| Bypass via DevTools             | Possible — anyone with browser tools can edit `localStorage` / sessionStorage directly |
| What admin actually controls    | **Only that user's local browser view** — not the deployed site          |
| Persistence to all visitors     | Requires Export JSON → commit → deploy                                   |

**TL;DR**: Admin auth is a *speed bump* preventing casual edits. The real "deploy" gate is your git repo, which is properly authenticated.

For a genuinely secure multi-user CMS, add a backend:
- **Firebase Firestore** + Firebase Auth (free tier OK)
- **Supabase** (Postgres + Auth)
- **GitHub API commits** via a Personal Access Token (PAT) — overwrite `data/portfolio.json` directly from the panel

---

## 14. Troubleshooting

### "⚠️ Could not load portfolio data"
- You're opening `index.html` via `file://`. Use **Live Server**.

### Admin button doesn't appear
- Check browser console. `AdminPanel.jsx` must load before `App.jsx` in [index.html](index.html).

### Google Sign-In button is blank / "popup closed"
- Verify your **Authorized JavaScript origins** in Google Cloud Console exactly match the URL in your address bar (including port, e.g. `:5500`).
- Make sure you saved the Client ID in **Settings**.
- Open DevTools console for the actual GSI error.

### `<email> is not authorized`
- Add the email under **Settings → Allowed Emails** and click **Save Google Config**.

### Edits don't show up after refresh
- They should — `App.jsx` reads `localStorage["portfolio-data"]` on load. If not, check that **Save & Publish** ran without an error toast.

### Edits are showing but I want the original back
- Click **Reset** in the admin panel footer, or in DevTools: `localStorage.removeItem("portfolio-data")` and refresh.

### I forgot the admin password
- DevTools → Application → Local Storage → delete the key `portfolio-admin-pwd`. The default `admin123` is restored.

### Theme flashes white on load
- The pre-paint script in [index.html](index.html) `<head>` should prevent this. Make sure it isn't moved or deleted.

---

## 15. Roadmap / Ideas

- [ ] Add a `PersonalProjects.jsx` component to render `personalProjects[]` on the page (data already exists)
- [ ] Drag-to-reorder items in admin lists
- [ ] Image upload (currently only URL — could integrate Cloudinary)
- [ ] Direct GitHub API commit from admin → no manual export step
- [ ] Auto-import from LinkedIn / Trailhead profile
- [ ] Multi-language support
- [ ] Print-friendly resume view

---

**Built with React, Salesforce vibes, and zero build tools.** ⚡
