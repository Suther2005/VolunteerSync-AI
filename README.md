<div align="center">
  <img src="https://img.shields.io/badge/Google_Solution_Challenge-2025-4285F4?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" />
  <img src="https://img.shields.io/badge/Gemini_AI-4285F4?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
</div>

# 🌿 VolunteerSync AI

> **AI-Powered Volunteer Coordination Platform for Social Impact Organizations**
> Smart Resource Allocation — Data-Driven Volunteer Coordination

---

## 🎯 Problem

NGOs and colleges waste **hours** manually matching volunteers to tasks using WhatsApp groups and spreadsheets.
The result: skill mismatches, no-shows, language barriers, and unfair task distribution — causing chaos during
blood donation camps, disaster response, and college outreach events.

## ✅ Solution

VolunteerSync AI uses **Google Gemini 1.5 Pro** to intelligently match volunteers to tasks based on:
- 🧠 Skills and qualifications
- 🌐 Language preference (Tamil + English)
- 📍 Location and distance
- ⏰ Availability
- 📊 Historical reliability score

Every match comes with a **human-readable explanation**, not just a number.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🧠 **Explainable AI Matching** | Gemini explains *why* each volunteer was matched — organizers read the reasoning before approving |
| 🌐 **Multilingual** | Full Tamil + English UI. AI chatbot responds in the user's language |
| ⚠️ **No-Show Prediction** | AI flags high-risk volunteers before events based on reliability history |
| 🚨 **Crisis Mode** | One-click emergency reallocation when volunteers don't show up |
| ⚖️ **Fairness Monitoring** | Monthly AI reports detect if the same volunteers keep getting all good tasks |
| 📊 **Smart Analytics** | Post-event AI reports with actionable recommendations |
| 📱 **PWA Ready** | Mobile-friendly, works offline for coordinators |
| 🔔 **Real-time Notifications** | Firebase FCM push notifications for assignments, reminders, and crisis alerts |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│              React Web App (Firebase Hosting)                │
│  Landing · Login · Onboarding · Volunteer · Organizer       │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS
┌──────────────────────▼──────────────────────────────────────┐
│         Firebase Cloud Functions (Node.js 18)                │
│  auth · events · matching · notifications · attendance       │
│  analytics · crisis · scheduled(no-show detection)          │
└──┬───────┬──────────┬────────┬──────────┬───────────────────┘
   │       │          │        │          │
   ▼       ▼          ▼        ▼          ▼
Firestore  Auth    Gemini    FCM       Maps
(DB)    (Google)  1.5 Pro  (Push)    (Location)
   │
   ▼
BigQuery → Looker Studio
```

---

## 🛠️ Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | React 18 + Vite + Tailwind CSS | Fast, component-based, mobile-ready |
| Backend | Firebase Cloud Functions (Node.js 18) | Serverless, scalable, free tier |
| Database | Cloud Firestore | Real-time NoSQL, offline support |
| Auth | Firebase Auth + Google Sign-In | Secure, one-click login |
| AI Engine | Google Gemini 1.5 Pro | Matching, chatbot, reports, fairness |
| Notifications | Firebase Cloud Messaging | Push notifications to all devices |
| Location | Google Maps JavaScript API | Distance-aware matching |
| Analytics | BigQuery + Looker Studio | Deep organizational insights |
| Hosting | Firebase Hosting | Global CDN, instant deploy |
| i18n | i18next | Tamil + English, extensible |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Firebase CLI: `npm install -g firebase-tools`
- Firebase project (free tier works)
- Gemini API key (free at aistudio.google.com)

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/volunteersync-ai
cd volunteersync-ai

# Frontend
cd frontend && npm install

# Backend
cd ../backend/functions && npm install
```

### 2. Configure Environment

```bash
# Frontend
cp frontend/.env.example frontend/.env.local
# → Fill in Firebase + Gemini + Maps API keys

# Backend functions config
firebase functions:config:set gemini.api_key="YOUR_GEMINI_KEY"
```

### 3. Run Locally

```bash
# Terminal 1 — Frontend (http://localhost:3000)
cd frontend && npm run dev

# Terminal 2 — Emulators
firebase emulators:start --only auth,firestore,functions,storage
```

### 4. Deploy

```bash
cd frontend && npm run build && cd ..
firebase deploy
```

**Live in 2 minutes at** `https://your-project.web.app`

---

## 📁 Project Structure

```
volunteersync-ai/
├── frontend/                    # React app
│   └── src/
│       ├── pages/               # Landing, Login, Onboarding, Volunteer, Organizer
│       ├── components/          # UI components (common, layout, ai, maps)
│       ├── hooks/               # useGemini, useFirestore, useAuth
│       ├── services/            # eventService, matchingService, attendanceService
│       ├── context/             # AuthContext, LanguageContext, NotificationContext
│       ├── firebase/            # Firebase config, auth helpers
│       ├── i18n/                # en.json, ta.json translations
│       └── utils/               # formatDate, scoreColor, constants
├── backend/
│   └── functions/src/
│       ├── auth/                # User creation trigger
│       ├── events/              # Event CRUD
│       ├── matching/            # Gemini AI matching
│       ├── notifications/       # FCM + Firestore notifications
│       ├── attendance/          # QR check-in, check-out, no-show
│       ├── analytics/           # Event stats, AI reports, fairness
│       └── crisis/              # Crisis mode reallocation
├── docs/                        # Setup guide, API reference, DB schema, demo script
├── prompts/                     # Gemini prompt templates
├── firestore.rules              # Security rules
├── firestore.indexes.json       # Composite indexes
├── storage.rules                # Storage rules
├── firebase.json                # Firebase config
└── .github/workflows/deploy.yml # CI/CD pipeline
```

---

## 👥 User Roles

| Role | Access |
|------|--------|
| **Volunteer** | Profile, assignments, events, impact stats, AI chatbot |
| **Organizer** | Create events, run AI matching, manage attendance, analytics |
| **Coordinator** | On-ground QR check-in, attendance management |
| **Super Admin** | All access, cross-org analytics, audit logs |

---

## 🌐 Multilingual Support

- **English** and **Tamil** fully supported
- Language toggle in sidebar and topbar
- AI chatbot auto-detects and responds in user's language
- All UI strings in `src/i18n/en.json` and `src/i18n/ta.json`
- Easily extend to Telugu, Kannada, Hindi by adding new JSON files

---

## 🔒 Security & Fairness

- **Firestore rules** enforce role-based access at database level
- **Volunteer coordinates** shown as distance only — never exact location
- **AI bias prevention** — matching prompt explicitly ignores name/gender/demographics
- **Audit trail** — every AI decision logged in `ai_match_logs` collection
- **Human-in-the-loop** — all AI matches require organizer approval, never auto-assigned
- **Fairness monitoring** — monthly AI report detects systematic exclusion patterns

---

## 📈 Google Ecosystem Usage

1. Firebase Authentication — Google Sign-In
2. Cloud Firestore — Primary database with real-time updates
3. Firebase Hosting — Global CDN deployment
4. Firebase Cloud Functions — Serverless backend (8 modules)
5. Firebase Cloud Messaging — Push notifications
6. Firebase Storage — Profile photos, QR codes
7. Gemini 1.5 Pro — AI matching, chatbot, reports, fairness
8. Google Maps API — Location-aware volunteer matching
9. BigQuery — Long-term analytics export
10. Looker Studio — Organizational dashboards

---

## 🗺️ Future Roadmap

- [ ] Flutter mobile app (Android + iOS)
- [ ] Vertex AI fine-tuned model on historical event data
- [ ] WhatsApp notifications via Twilio
- [ ] Multi-organization federation (national NGO networks)
- [ ] Offline coordinator mode (IndexedDB sync)
- [ ] More languages: Telugu, Kannada, Hindi, Malayalam
- [ ] Automated post-event volunteer surveys
- [ ] Integration with Google Calendar for availability sync

---

## 📄 License

MIT © 2025 VolunteerSync AI Team

Built with ❤️ for the Google Solution Challenge 2025
