# 🎰 Freshers Grand Lucky Draw - Live Jackpot Contest (v2.0)

A luxury, cinema-grade, real-time Lucky Draw & Jackpot web application built for live parties, freshers welcomes, corporate annual galas, weddings, and high-energy stage events.

🌐 **Official Live URL**: [https://luckydraw.codebuilders.co.in/](https://luckydraw.codebuilders.co.in/)  
⚡ **Vercel Mirror**: [https://freshers-lucky-draw.vercel.app/](https://freshers-lucky-draw.vercel.app/)

---

## ✨ Features & Highlights

### 👑 1. Grand Public Stage Screen (`/`)
- **Luxury Midnight & Gold Neon Theme**: Crafted for large 4K projectors, LED video walls, and TVs.
- **🔊 Synthesized Web Audio API Sound Engine**: Zero-asset, zero-latency procedural audio engine running in pure JavaScript:
  - 🎵 *Spin Ticks*: Realistic mechanical drum ticks that decelerate in tension.
  - ⏱️ *Countdown Suspense Riser*: Urgent countdown beeps in the final 5 seconds.
  - 💥 *Party Popper Crack ("POP")*: High-impact explosive pop snap and air dispersion sound.
  - 🎆 *Fireworks Sky Boom*: Deep bass detonations as rockets explode in the sky.
  - 🎺 *Triumphant Fanfare*: Multi-tone orchestral victory fanfare on champion reveal.
  - 🔓 *Auto-Unlock Listeners*: Resumes `AudioContext` on user interaction (clicks, mouse movements, touch, keyboard) across mobile and desktop browsers.
- **🎊 Full-Screen Confetti Rain & Fireworks Canvas Engine**:
  - Continuous multicolored ribbons raining from the top ceiling across mobile and desktop.
  - High-altitude fireworks rocket explosions with realistic physics and gravity decay.
  - Clean atmospheric background with zero distracting lines.
- **⏱️ 30-Second High-Tension Spin Reel**:
  - Shuffles strictly **real, qualified attendee names** directly from the PostgreSQL database.
  - Decelerating speed curves during the final seconds.
  - **Automatic Winner Reveal** at 0s with instant fanfare and fireworks.
- **📱 Zero Overflow Winner Plaque**: Fluid responsive text containment (`overflowWrap: anywhere`) ensures names and emails never break out of the card container on any device.
- **Dynamic Stage Modes**:
  - `waiting`: Welcome stage, VIP crown animation, attendee counter, and registration QR code.
  - `registration_open`: Live mobile ticket entry window with live attendee count.
  - `registration_closed`: Locked ticket drum state freezing all entries.
  - `spinning`: 30-second live drum shuffle with decelerating sound ticks.
  - `result_declared`: Grand VIP winner plaque, victory fanfare, continuous confetti rain, and fireworks.

---

### 🎛️ 2. Host Director Cockpit (`/admin`)
- **Widescreen 2-Column Dashboard**: Side-by-side operations on laptops & desktop screens with single-column responsive stacking on mobile phones.
- **📺 Live Embedded Stage Monitor**: Real-time mirror view of the public stage screen with a synchronized spinning progress bar.
- **🎯 3-Step Guided Workflow**:
  - **Step 1**: Open Registration (manual host control).
  - **Step 2**: Lock Registration to freeze entries before spin.
  - **Step 3**: Start 30s Spin Wheel with automatic winner reveal.
- **🔁 Absentee Re-Spin & Audit History**: If the chosen winner is not present in the venue, 1-click records them as `ABSENT` in `winners_log`, disqualifies them from the drum, and immediately initiates a new 30s spin.
- **🔒 Center-Portaled Confirmation Modals**: Viewport-centered modals prevent accidental state changes.
- **📋 Live Attendee Directory**: Real-time search, status badges (`IN DRUM`, `WINNER`, `DISQUALIFIED`), and manual disqualify/reinstate actions.
- **📜 Winners History Log**: Complete audit trail of all confirmed and absent winners per round with exact timestamps.
- **🔊 Stage Sound Check**: Quick test triggers for spin ticks, countdown beeps, confetti pops, and victory fanfare.

---

### 📱 3. Mobile Attendee Experience
- **1-Time Strict Registration**: Each guest enters their full name and email once.
- **Instant Verified Lucky Ticket**: Confirmed digital pass locked in the live stage drum.
- **Auto-Lock Enforcement**: Late entries are rejected on both client and PostgreSQL database RLS levels once registration closes.
- **WhatsApp & Social Preview**: Fully optimized `< 200KB` preview image (`card.png` / `card.jpg`) and OpenGraph metadata ensuring rich link previews on WhatsApp Mobile, Telegram, Facebook, and Twitter.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend Framework** | React 18 + Vite |
| **Styling** | Vanilla CSS (CSS Variables, Glassmorphism, GPU Hardware Acceleration) |
| **Audio Synthesis** | Pure Web Audio API (No MP3/WAV dependencies) |
| **Visual Effects** | HTML5 Canvas 2D Physics Engine (Confetti & Fireworks) |
| **Backend & Database** | Supabase (PostgreSQL, Row Level Security) |
| **Realtime Sync** | Supabase Realtime WebSockets |
| **Authentication** | Supabase Auth |
| **Deployment** | Vercel |

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **Supabase Account** (Free tier supported)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/Jainish-2901/Grand-Party-Lucky-Draw.git
cd Grand-Party-Lucky-Draw

# Install dependencies
npm install
```

### 3. Setup Environment Variables
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Database Schema Setup (Supabase SQL)
Open your **Supabase SQL Editor** and execute the script in [`supabase/schema.sql`](supabase/schema.sql):
- Creates `event_state`, `participants`, and `winners_log` tables.
- Sets up Row Level Security (RLS) policies and Realtime replication channels.
- Configures `pick_winner()`, `mark_absent_and_respin()`, and `confirm_winner()` database functions.

### 5. Run Locally
```bash
npm run dev
```
- **Public Big Screen**: [http://localhost:5173/](http://localhost:5173/)
- **Host Admin Cockpit**: [http://localhost:5173/admin](http://localhost:5173/admin)

---

## 👨‍💻 Designed & Developed By

**Jainish Dabgar**
- 🌐 **Portfolio**: [https://jainishdabgar.vercel.app/](https://jainishdabgar.vercel.app/)
- 💼 **LinkedIn**: [https://www.linkedin.com/in/jainish-dabgar-87474a320/](https://www.linkedin.com/in/jainish-dabgar-87474a320/)
- 📸 **Instagram**: [https://www.instagram.com/dabgar_jainish_2901/](https://www.instagram.com/dabgar_jainish_2901/)
- 🐙 **GitHub**: [https://github.com/Jainish-2901](https://github.com/Jainish-2901)
- ✉️ **Email**: [jainishdabgar2901@gmail.com](mailto:jainishdabgar2901@gmail.com)

---

## 🚀 Community Partner

**CodeBuilders Community**
- 🌐 **Website**: [https://www.codebuilders.co.in/](https://www.codebuilders.co.in/)
- 💼 **LinkedIn**: [https://www.linkedin.com/in/code-builders-bca-74b131355](https://www.linkedin.com/in/code-builders-bca-74b131355)
- 📸 **Instagram**: [https://www.instagram.com/codebuilders.bca](https://www.instagram.com/codebuilders.bca)

---

## 📄 License
MIT License. Built for unforgettable party celebrations! 🎉
