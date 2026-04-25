# VolunteerSync AI — Complete Setup Guide

## Prerequisites
- Node.js 18+
- npm or yarn
- Firebase CLI: npm install -g firebase-tools
- Google Cloud account with billing enabled (free tier is sufficient)

## Step 1: Firebase Project Setup

1. Go to https://console.firebase.google.com
2. Create new project: "volunteersync-ai"
3. Enable Google Analytics (optional)

### Enable Services:
- Authentication → Sign-in method → Enable Google + Email/Password
- Firestore Database → Create in production mode
- Storage → Get started
- Functions → Get started
- Hosting → Get started

## Step 2: Get Gemini API Key

1. Go to https://aistudio.google.com
2. Click "Get API key" → Create API key
3. Copy the key

## Step 3: Get Google Maps API Key

1. Go to https://console.cloud.google.com
2. APIs & Services → Enable "Maps JavaScript API" + "Places API"
3. Credentials → Create API Key

## Step 4: Clone and Configure

```bash
git clone https://github.com/yourusername/volunteersync-ai
cd volunteersync-ai
```

### Frontend config:
```bash
cd frontend
cp .env.example .env.local
```

Fill in .env.local:
```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=volunteersync-ai.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=volunteersync-ai
VITE_FIREBASE_STORAGE_BUCKET=volunteersync-ai.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc
VITE_GOOGLE_MAPS_API_KEY=AIza...
VITE_GEMINI_API_KEY=AIza...
```

### Backend config:
```bash
cd ../backend/functions
cp .env.example .env
```

Fill in .env:
```
GEMINI_API_KEY=AIza...
GOOGLE_CLOUD_PROJECT=volunteersync-ai
```

## Step 5: Install Dependencies

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend/functions
npm install
```

## Step 6: Update .firebaserc

Edit .firebaserc:
```json
{
  "projects": {
    "default": "your-actual-firebase-project-id"
  }
}
```

## Step 7: Deploy Firestore Rules + Indexes

```bash
cd /path/to/volunteersync-ai
firebase login
firebase deploy --only firestore:rules,firestore:indexes
```

## Step 8: Run Locally (Development)

```bash
# Terminal 1 — Frontend
cd frontend
npm run dev

# Terminal 2 — Firebase Emulators
firebase emulators:start --only auth,firestore,functions,storage
```

Open: http://localhost:3000

## Step 9: Deploy to Production

```bash
# Build frontend
cd frontend
npm run build

# Deploy everything
cd ..
firebase deploy
```

Your app will be live at: https://volunteersync-ai.web.app

## Step 10: Set Firebase Functions Config

```bash
firebase functions:config:set gemini.api_key="YOUR_GEMINI_KEY"
firebase deploy --only functions
```

## Troubleshooting

**Gemini API errors:** Make sure API key is set in both .env.local (frontend) and functions config (backend)

**Auth not working:** Check Firebase console → Authentication → Authorized domains → Add localhost

**Firestore permission denied:** Check firestore.rules is deployed — run firebase deploy --only firestore:rules

**Functions not deploying:** Ensure Node.js 18 is selected in Firebase console → Functions → Settings
