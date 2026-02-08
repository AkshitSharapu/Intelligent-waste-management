# EcoSync | Smart Waste Management Protocol

EcoSync is a high-fidelity, futuristic Smart Waste Management platform designed to optimize urban waste collection through real-time intelligence, gamified citizen engagement, and streamlined driver operations.

## 🚀 Vision
To transform urban waste management into a seamless, data-driven ecosystem where every node (citizen, bin, and vehicle) is synchronized for maximum efficiency and environmental impact.

## ✨ Key Features

### 👤 Citizen Dashboard (The Node)
- **Live Bin Visualization**: 3D-ish real-time fill level monitoring.
- **Eco-Credits System**: Earn rewards for responsible waste disposal.
- **Node Recharge**: Integrated wallet system for utility transactions.
- **Priority Collection**: Schedule specialized pickups (E-Waste, Bulky) with one tap.

### 🚛 Driver Dashboard (Intelligence)
- **Route Intelligence**: Optimized navigation paths powered by operational data.
- **Live Queue**: Real-time task list prioritized by unit fill levels.
- **Mission Stats**: Real-time tracking of fuel efficiency and distance to depot.
- **Confimation Protocol**: Secure verification for every collection event.

### 🛡️ Admin Dashboard (The Core)
- **Operational Feed**: Real-time stream of all network activities.
- **Network Overview**: Monitor active units, critical alerts, and total tonnage.
- **Node Directory**: Manage and verify all citizen and driver nodes.
- **Analytics Index**: Deep-dive into waste generation patterns.

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Framer Motion, Lucide React.
- **Navigation**: React Router 7, Leaflet (Maps).
- **Communication**: Axios, Toast Notification System.
- **Backend**: Node.js, Express, Axios.
- **Design**: Cyberpunk/Neon-Dark aesthetic with Glassmorphism and Micro-animations.

## 📥 Installation & Setup

### Prerequisites
- Node.js (v18+)
- npm or yarn

### 1. Clone & Initialize
```bash
git clone <repository-url>
cd smart-waste-management
```

### 2. Backend Setup
```bash
cd server
npm install
# Create a .env file with VITE_API_URL and other config
node index.js
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev -- --host
```

## 📜 Protocol v4.0
EcoSync operates on a high-speed data backbone ensures 99.9% uptime for critical waste infrastructure monitoring. All transmissions are encrypted and verified through the core operational feed.

---
*Built with ❤️ for a cleaner, smarter future.*
