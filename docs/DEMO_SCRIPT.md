# VolunteerSync AI — Demo Script (5 Minutes)

## Opening (30 seconds)
"Every year thousands of NGO events fail—not for lack of volunteers, but because
the right volunteer never reaches the right task. VolunteerSync AI fixes this with
Google Gemini, Firebase, and Maps."

## Demo Flow

### 1. Landing Page (30s)
- Show hero + feature cards
- Highlight: Tamil/English toggle → switch to Tamil → show translated UI
- Click "I'm an Organizer"

### 2. Organizer Login + Dashboard (30s)
- Login with Google (Firebase Auth)
- Show stats: 4 events, 127 confirmed, 3 no-show risk flags
- Show the red alert banner: "3 volunteers flagged as no-show risk"

### 3. Create Event (45s)
- Click "+ New Event"
- Fill form: "Blood Donation Camp", July 15, PSG Arts College
- Add required skills: First Aid, Tamil Speaker
- Click "Create & Run AI Matching" → loading animation

### 4. Matching Center — CORE AI DEMO (90s)
- Show Matching Center table
- Point to Priya K.: Score 94%, "Low no-show risk" green badge
- Click on Gemini Explanation:
  "Priya has First Aid + Nursing qualifications matching all requirements.
   Tamil speaker. 1.8km from venue. 94% reliability score. Rank #1"
- Show Siva M.: Score 67%, Red "⚠ High risk" badge
- Read explanation: "1 previous no-show. Recommend adding a backup volunteer."
- Click Approve on Priya → toast: "Volunteer notified via FCM!"

### 5. Volunteer View (45s)
- Open Volunteer Dashboard (demo account)
- Show assignment card with the Gemini explanation
- Show QR code → "This is shown at event check-in"
- Show multilingual AI chatbot → type "என் assignment என்ன?"
  → Bot replies in Tamil with assignment details

### 6. Crisis Mode (30s)
- Back to Organizer view
- Click red "🚨 Crisis Mode" button
- Show: "3 no-shows for Donor Support task"
- Show ranked substitute list from Gemini
- Click "Reassign All 3" → toast: "3 volunteers reallocated! FCM sent."

### 7. Analytics (30s)
- Navigate to Analytics
- Show charts: fill rate 89%, completion 94%
- Click "Regenerate" on AI Report → Gemini generates insights
- Show Fairness Report → "76/100 fairness score, 3 patterns flagged"

## Closing
"VolunteerSync AI uses 10 Google services — Gemini, Firebase, Maps, BigQuery —
to bring AI-powered coordination to NGOs that previously relied on WhatsApp and
spreadsheets. It's deployable in minutes, scales to millions of events, and
speaks Tamil."

## Google Tech Callouts (for judges)
✓ Firebase Auth — Google Sign-In
✓ Cloud Firestore — real-time database
✓ Firebase Hosting — production deploy
✓ Cloud Functions — serverless backend
✓ Firebase FCM — push notifications
✓ Firebase Storage — profile photos, QR codes
✓ Gemini 1.5 Pro — AI matching, chatbot, reports
✓ Google Maps API — location-aware matching
✓ BigQuery — analytics export
✓ Looker Studio — dashboards (future)
