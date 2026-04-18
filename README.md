# 🌐 GDG Community Website

A full-stack community platform built to manage events, share posts, and enable real-time interaction within a developer community.

---

## 🚀 Live Demo
🔗 https://your-portfolio-link.vercel.app

---

## 📌 Overview
This project is designed for a developer community (GDG) to:
- Create and manage events  
- Share posts and updates  
- Interact through likes and comments  
- Build an engaging and interactive platform  

---

## ✨ Features

### 🔹 Events Section
- Add multiple events dynamically  
- Real-time comments for each event  
- Form reset after submission  

---

### 🔹 Gallery Section
- Add posts with image and caption  
- Like ❤️ functionality with real-time count  
- Comment 💬 system per post  
- Displays latest posts first  

---

### 🔹 About Section
- GDG branding with logo  
- LinkedIn & Instagram integration  
- Responsive layout  

---

## 🛠️ Tech Stack

- **Frontend:** React, Vite, JavaScript, HTML, CSS  
- **Styling:** Tailwind CSS  
- **Backend / Database:** Supabase  
- **Deployment:** Vercel  
- **Tools:** Git, VS Code  

---

## 📁 Project Structure
gdg-community/
│
├── public/                     # Static assets (images, favicon)
│
├── src/                        # Main source code
│   ├── components/             # Reusable UI components
│   ├── pages/                  # Pages (Events, Gallery, About)
│   ├── services/               # API & Supabase logic
│   ├── utils/                  # Helper functions
│   ├── hooks/                  # Custom React hooks (optional)
│   └── assets/                 # Images, icons
│
├── supabase/                   # Backend configuration
│   ├── functions/              # Edge functions
│   ├── migrations/             # Database schema
│   └── config.toml             # Supabase config
│
├── .env                        # Environment variables (not pushed)
├── .gitignore                  # Ignored files
├── package.json                # Dependencies
├── package-lock.json           # Lock file
├── vite.config.ts              # Vite config
├── tailwind.config.ts          # Tailwind config
├── postcss.config.js           # PostCSS config
├── index.html                  # Entry HTML
└── README.md                   # Documentation

---

## ⚙️ Key Functionalities

- Dynamic rendering of events and posts  
- Real-time updates for likes and comments  
- Database integration using Supabase  
- Form validation and reset handling  
- Fully responsive design  

---

## 📦 Installation

```bash
git clone https://github.com/anushka2566/gdgcommunity.git
cd gdgcommunity
npm install
npm run dev
