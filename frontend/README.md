# LECBiotec Frontend (Next.js PWA)

This is the premium frontend engine for the LECBiotec platform, designed for speed, beauty, and offline resilience.

## 🚀 Getting Started

### 1. Requirements
Ensure the **Backend Server** is running on port 5000.

### 2. Installation
```bash
cd frontend
npm install
```

### 3. Development Mode
```bash
npm run dev
```
The app will be available at `http://localhost:3000`.

## 🛠️ Key Features
- **PWA Ready**: Installable on iOS/Android via Safari/Chrome.
- **Admin Tower**: Full dashboard layout at `/admin`.
- **Fuzzy Search**: Connected to the backend's regex search engine.
- **Mobile First**: Responsive design using Tailwind CSS.
- **Type-Safe**: Built with TypeScript and TanStack Query.

## 📁 Directory Architecture
- `/app`: App Router pages (Admin, Auth, Home).
- `/components`: Reusable UI modules and Layouts.
- `/lib/api.ts`: Centralized Axios instance for backend communication.
- `/public`: Manifest, Icons, and Service Worker assets.
