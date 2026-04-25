# VolunteerSync AI — Firestore Database Schema

## Collections

### users/{userId}
```json
{
  "uid": "string",
  "email": "string",
  "displayName": "string",
  "photoURL": "string",
  "role": "volunteer|organizer|coordinator|superadmin",
  "createdAt": "Timestamp",
  "lastLogin": "Timestamp",
  "language": "en|ta",
  "fcmToken": "string|null"
}
```

### volunteers/{userId}
```json
{
  "uid": "string",
  "displayName": "string",
  "email": "string",
  "city": "string",
  "phone": "string",
  "skills": ["First Aid","Nursing"],
  "languages": ["Tamil","English"],
  "availability": {"Mon_9am": true, "Sat_9am": true},
  "reliabilityScore": 94,
  "totalHours": 34,
  "completedEvents": 8,
  "noShowCount": 0,
  "photoURL": "string"
}
```

### events/{eventId}
```json
{
  "title": "Blood Donation Camp",
  "date": "2025-07-15",
  "startTime": "09:00",
  "endTime": "17:00",
  "location": "PSG Arts College",
  "organizerId": "string",
  "status": "draft|recruiting|active|completed|cancelled",
  "capacity": 30,
  "filledCount": 24,
  "requiredSkills": ["First Aid","Tamil"]
}
```

### events/{eventId}/tasks/{taskId}
```json
{
  "title": "First Aid Station",
  "requiredSkills": ["First Aid","Nursing"],
  "requiredLanguage": "Tamil",
  "startTime": "09:00",
  "endTime": "17:00",
  "minVolunteers": 2,
  "maxVolunteers": 4,
  "currentAssigned": 2,
  "status": "open|filled|in_progress|completed"
}
```

### assignments/{assignmentId}
```json
{
  "eventId": "string",
  "taskId": "string",
  "volunteerId": "string",
  "organizerId": "string",
  "status": "pending|confirmed|rejected|no_show|checked_in|completed|cancelled",
  "matchScore": 94,
  "matchExplanation": "Priya has First Aid + Nursing...",
  "noShowRisk": "low|medium|high",
  "assignedAt": "Timestamp",
  "confirmedAt": "Timestamp|null",
  "completedAt": "Timestamp|null"
}
```

### attendance/{attendanceId}
```json
{
  "assignmentId": "string",
  "volunteerId": "string",
  "eventId": "string",
  "taskId": "string",
  "coordinatorId": "string",
  "checkInTime": "Timestamp",
  "checkOutTime": "Timestamp|null",
  "hoursLogged": 7.8,
  "method": "qr|manual"
}
```

### notifications/{notifId}
```json
{
  "recipientId": "string",
  "type": "welcome|assignment|reminder|crisis|achievement",
  "title": "string",
  "body": "string",
  "data": {},
  "read": false,
  "createdAt": "Timestamp"
}
```

### ai_match_logs/{logId}
```json
{
  "eventId": "string",
  "taskId": "string",
  "type": "matching|crisis_mode|event_created",
  "matchesGenerated": 12,
  "approvedByOrganizer": 4,
  "latencyMs": 2340,
  "createdAt": "Timestamp"
}
```

### reports/{reportId}
```json
{
  "eventId": "string",
  "generatedBy": "string",
  "type": "post_event|fairness|monthly",
  "content": "string",
  "stats": {},
  "createdAt": "Timestamp"
}
```
