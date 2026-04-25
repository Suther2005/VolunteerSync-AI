const functions = require('firebase-functions')
const admin = require('firebase-admin')

exports.onUserCreated = functions.auth.user().onCreate(async (user) => {
  try {
    await admin.firestore().collection('users').doc(user.uid).set({
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || '',
      photoURL: user.photoURL || '',
      role: 'volunteer',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastLogin: admin.firestore.FieldValue.serverTimestamp(),
      language: 'en',
      fcmToken: null,
    })
    await admin.firestore().collection('notifications').add({
      recipientId: user.uid,
      type: 'welcome',
      title: '👋 Welcome to VolunteerSync AI!',
      body: 'Your profile is ready. Browse events near you and start making an impact!',
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    })
    console.log('New user created:', user.uid)
  } catch (err) {
    console.error('onUserCreated error:', err)
  }
})
