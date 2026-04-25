# VolunteerSync AI — Cloud Functions API Reference

## Event Functions
- createEvent({title, date, location, startTime, endTime, capacity, skills, tasks[]}) → {success, eventId}
- updateEvent({eventId, updates{}}) → {success}
- deleteEvent({eventId}) → {success}
- getOrganizerEvents({}) → Event[]

## Matching Functions
- runAIMatching({eventId, taskId}) → {success, matches[], latencyMs}
- approveMatch({eventId, taskId, volunteerId, matchScore, explanation}) → {success, assignmentId}
- rejectMatch({assignmentId, reason}) → {success}
- bulkApproveMatches({matches[]}) → {success, results[]}

## Attendance Functions
- checkInVolunteer({assignmentId, volunteerId, eventId, taskId, method}) → {success, attendanceId}
- checkOutVolunteer({attendanceId, assignmentId, volunteerId}) → {success, hoursLogged}
- markNoShow({assignmentId, volunteerId}) → {success}
- getEventAttendance({eventId}) → Attendance[]

## Analytics Functions
- getEventStats({eventId}) → {fillRate, completionRate, noShowRate, totalHours}
- generateAIReport({eventId}) → {success, report, reportId, stats}
- getFairnessReport({organizerId}) → {fairnessScore, flaggedPatterns[], recommendations[]}

## Crisis Functions
- triggerCrisisMode({eventId, taskId}) → {success, substitutes[], noShowCount}
- reallocateVolunteers({eventId, targetTaskId, volunteerIds[]}) → {success, results[], reassigned}
