# 🎰 Grand Party Lucky Draw - Live Jackpot Contest

A luxury, cinema-grade, real-time Lucky Draw & Jackpot web application built for live parties, corporate annual galas, weddings, and high-energy stage events.

---

## ✨ Features & Highlights

### 👑 1. Grand Public Stage Screen (`/`)
- **Luxury Midnight & Gold Neon Theme**: Designed for large 4K projectors, TVs, and LED video walls.
- **Synthesized Web Audio Sound Engine**: High-fidelity procedural audio built with the Web Audio API without needing external sound assets:
  - 🎵 *Spin Ticks*: Realistic drum ticks that decelerate with tension.
  - ⏱️ *Countdown Riser*: Urgent suspense beeps in the final 5 seconds.
  - 🎺 *Triumphant Fanfare*: Multi-tone victory trumpets on champion reveal.
  - ✨ *Victory Bells*: Sparkling arpeggiated bells on winner celebration.
- **Celebration Particle Canvas**: Multi-colored fireworks rockets, confetti bursts, and ambient floating gold bokeh particles.
- **Smooth 60s Suspense Spin Reel**: Fast-paced name shuffling with real-time countdown and automatic confetti/fireworks winner announcement.
- **Dynamic Stages**:
  - `waiting`: Welcome banner, VIP crown animation, and live attendee count.
  - `registration_open`: Live countdown clock & mobile QR ticket registration.
  - `registration_closed`: Locked ticket drum with total guest count.
  - `spinning`: 60-second high-energy spinning reel with decelerating audio ticks.
  - `result_declared`: Grand VIP winner plaque, victory fanfare, and fireworks.

---

### 🎛️ 2. Host Director Cockpit (`/admin`)
- **Widescreen 2-Column Dashboard**: Side-by-side operations on laptops & desktop screens with single-column responsive stacking on mobile phones.
- **📺 Live Embedded Stage Monitor**: Real-time view of what is appearing on the big screen.
- **🎯 3-Step Guided Workflow**:
  - **Step 1**: Open Registration (5 min) with live timer.
  - **Step 2**: Lock Registration to freeze entries before spin.
  - **Step 3**: Start 60s Spin Wheel with automatic winner reveal.
- **🔁 Winner Absent Re-Spin**: If the announced winner is not present in the hall, one click records them as `ABSENT` in the audit log, disqualifies them from the drum, and immediately triggers a new 60s spin.
- **🔒 Action Confirmation Modals**: Portaled directly to the viewport center to prevent accidental clicks.
- **📋 Live Registered Attendees List**: Real-time search, status badges (`IN DRUM`, `WINNER`, `DISQUALIFIED`), and instant disqualify/reinstate actions.
- **📜 Winners History & Audit Log**: Tracks all confirmed and absent winners per round with exact timestamps.
- **🔊 Stage Sound Check**: Instant test buttons for spin ticks, beeps, and victory fanfare.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **Supabase Account** (Free tier supported)

### 2. Installation
```bash
# Clone the repository
git clone <repo-url>
cd lucky-draw-app

# Install dependencies
npm install
```

### 3. Setup Environment Variables
Create a `.env` file in the project root:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Database Setup (Supabase SQL)
Run the SQL script located in [`supabase/schema.sql`](supabase/schema.sql) in your **Supabase SQL Editor**:
- Creates `event_state`, `participants`, and `winners_log` tables.
- Enables Row Level Security (RLS) and Realtime replication channels.
- Adds `pick_winner` and `mark_absent_and_respin` stored procedures.

### 5. Run Locally
```bash
npm run dev
```
- **Public Big Screen**: [http://localhost:5173/](http://localhost:5173/)
- **Host Admin Cockpit**: [http://localhost:5173/admin](http://localhost:5173/admin)

---

## 📱 Mobile Attendee Registration Flow
1. Host clicks **Step 1: Open Registration** in the Admin Cockpit.
2. Public projector displays the QR code and registration countdown.
3. Guests scan the QR code on their smartphones and submit their Name & Email.
4. Entries immediately reflect in real-time in the host's attendee table.
5. Host clicks **Step 2: Lock Registration** and **Step 3: Start Spin**.

---

## 🛠️ Technology Stack
- **Frontend Framework**: React 18 + Vite
- **Styling**: Vanilla CSS with CSS Custom Properties & GPU Hardware Acceleration
- **Audio**: Web Audio API Procedural Synthesizer
- **Particles & FX**: HTML5 Canvas 2D Physics Engine
- **Backend / Realtime**: Supabase (PostgreSQL, Realtime WebSockets, Supabase Auth)

---

## 📄 License
MIT License. Built for unforgettable party celebrations! 🎉
