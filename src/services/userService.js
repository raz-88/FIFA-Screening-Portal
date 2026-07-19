import { createUserWithEmailAndPassword, deleteUser, updateProfile } from 'firebase/auth'
import { collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { db, provisioningAuth } from '../firebase/firebase'

export async function createPortalUser(user) {
  let createdUser
  try {
    const credential = await createUserWithEmailAndPassword(provisioningAuth, user.email.trim(), user.password)
    createdUser = credential.user
    await updateProfile(createdUser, { displayName: user.displayName.trim() })
    await setDoc(doc(db, 'users', createdUser.uid), {
      displayName: user.displayName.trim(),
      email: createdUser.email,
      role: user.role,
      active: true,
      createdAt: serverTimestamp(),
    })
    return { uid: createdUser.uid, email: createdUser.email, role: user.role }
  } catch (error) {
    if (createdUser) await deleteUser(createdUser)
    throw error
  }
}

export async function getPortalUsers() {
  const snapshot = await getDocs(collection(db, 'users'))
  return snapshot.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((first, second) => (first.displayName || first.email || '').localeCompare(second.displayName || second.email || ''))
}

export function updatePortalUser(userId, updates) {
  return updateDoc(doc(db, 'users', userId), updates)
}

export function setPortalUserActive(userId, active) {
  return updatePortalUser(userId, { active })
}

export function deletePortalUser(userId) {
  return deleteDoc(doc(db, 'users', userId))
}
