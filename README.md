# System.Habit 

A modern, tech-themed habit tracker designed to help you build and maintain daily routines. Built with **Next.js**, **React**, and **Tailwind CSS**.

Featuring a sleek "restrained tech" glassmorphic UI, rich data visualizations, and privacy-first local storage, System.Habit treats your routines as vital telemetry to monitor, analyze, and optimize.

## ✨ Features

- **Cyber-Aesthetic Dashboard**: Track your daily routines with a beautiful card-based layout featuring deep slate and cyan accents.
- **Activity Heatmap**: Visualize your 30-day consistency with a GitHub-style contribution graph.
- **Dynamic Stats Engine**: Deep dive into your performance with `recharts`-powered multi-line charts and pie graphs.
- **Streak Tracking**: Built-in system to automatically measure and calculate your unbroken habit chains.
- **Privacy First (Local Storage)**: All your data is kept exclusively on-device in the browser cache. Zero external databases or trackers.
- **Data Portability**: Full JSON payload export and import capabilities to backup your data or migrate between devices.
- **Fluid Animations**: High-performance layout transitions and micro-interactions provided by `framer-motion`.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router paradigm)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Visualization**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Dates**: [`date-fns`](https://date-fns.org/)

## 🚀 Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open the App:** Navigate to [http://localhost:3000](http://localhost:3000) with your browser.

## 📦 Ready for Deployment (Vercel)

System.Habit is designed to be effortlessly deployed to production. Since it acts essentially as an advanced Static Site (using purely client-side React and `localStorage`), there are **zero external databases, API keys, or backend configs** needed.

The easiest way to deploy is via [Vercel](https://vercel.com/new):

1. Commit and push this codebase to a GitHub, GitLab, or Bitbucket repository.
2. Log into [Vercel](https://vercel.com/) and create a "New Project".
3. Import your repository. 
4. Leave all settings exactly on their default values (Vercel automatically detects Next.js optimizations).
5. Click **Deploy**.

Within 60 seconds, your application will be live globally to the world, ready for personal use.

## 📁 Architecture

- `/app/page.tsx` - Main active dashboard and CRUD logic.
- `/app/stats/page.tsx` - Recharts visualizations bridging from localStorage.
- `/app/data/page.tsx` - Raw `.json` Blob exporter / FileReader overrides.
- `/app/settings/page.tsx` - Configuration toggles.
- `/components/Navigation.tsx` - Abstracted layout wrapper (responsive desktop sidebar / mobile bottom nav).

