# Ghumo
Group travel planner, expense splitter, live location map &amp; trip insights
# 🚗 Ghumo — Group Travel & Road Trip Companion

**Ghumo** is a clean, mobile-friendly web application built for road trips and group outings. Plan day-wise itineraries, split expenses with automatic minimum-transaction settlements, track live member locations on an interactive map, and analyze trip spending—all in one place.

🔗 **Live Demo:** https://rahul003639.github.io/Ghumo/

---

## ✨ Key Features

### 1. Trip Itinerary (*Kahan Ghumna Hai*)
- Create and manage trips with multiple members.
- Add day-wise stops with **day number**, **place name**, **time slot**, and notes.
- Toggle stops between **Planned** and **Visited** and filter by status.

### 2. Expense Splitter & Auto Settlement (*Kisne Kitna Kharch Kiya & Split*)
- Log expenses in **₹** across categories (`Fuel`, `Stay`, `Food`, `Tickets`, `Shopping`, `Other`).
- Split costs among selected members and view net balances instantly.
- **Simplified Settlements** algorithm calculates the minimum number of transactions required to settle up.

### 3. Live Location Map (*Ek Dusre Ki Location*)
- Interactive **Leaflet.js** map displaying active members with colored markers and popups.
- Per-member **Location Sharing ON/OFF** privacy toggle.
- **Use My GPS** button to update real-time location directly from your phone or browser (requires HTTPS).
- **Simulate Move** mode for testing route movement without traveling.

### 4. Trip Insights / Analytics
- KPI summary cards: **Total Spend**, **Average Spend per Member**, and **Total Expenses**.
- Interactive **Chart.js** visualizations for category-wise spending and member contributions.

---

## 🛠️ Tech Stack
- **Frontend:** HTML5, Tailwind CSS, Vanilla JavaScript
- **Maps:** Leaflet.js + OpenStreetMap
- **Charts:** Chart.js
- **Storage:** Browser `localStorage` (persistent across reloads)

---

## 🚀 How to Run Locally
1. Clone or download this repository.
2. Open `index.html` in any modern web browser.
3. For real GPS tracking on mobile, host via **GitHub Pages** (`https://...`) or a local HTTPS server.
