const { onCall, HttpsError } = require('firebase-functions/v2/https')
const admin = require('firebase-admin')
admin.initializeApp()
const roles = new Set(['ADMIN', 'SBH', 'NBH', 'SQ', 'VS', 'SECURITY', 'SB_ENTRANCE', 'VENUE_301', 'VENUE_501'])

exports.createPortalUser = onCall({
  region: 'asia-south2',
  cors: ['http://localhost:5173', 'http://127.0.0.1:5173'],
}, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'You must be signed in to create users.')
  const requester = await admin.firestore().collection('users').doc(request.auth.uid).get()
  if (!requester.exists || requester.data().role !== 'ADMIN') throw new HttpsError('permission-denied', 'Only administrators can create portal users.')
  const { displayName, email, password, role } = request.data || {}
  if (!displayName?.trim() || !email?.trim() || !password || !roles.has(role)) throw new HttpsError('invalid-argument', 'Provide a name, valid email, password, and role.')
  if (password.length < 6) throw new HttpsError('invalid-argument', 'Password must contain at least 6 characters.')
  let user
  try { user = await admin.auth().createUser({ displayName: displayName.trim(), email: email.trim(), password }); await admin.firestore().collection('users').doc(user.uid).set({ displayName: displayName.trim(), email: user.email, role, createdAt: admin.firestore.FieldValue.serverTimestamp(), createdBy: request.auth.uid }); return { uid: user.uid, email: user.email, role } } catch (error) { if (user) await admin.auth().deleteUser(user.uid); if (error.code?.startsWith('auth/')) throw new HttpsError('already-exists', error.message); console.error('createPortalUser failed', error); throw new HttpsError('internal', 'The user could not be created. Please try again.') }
})
