import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase/firebase'

const AuthContext = createContext(null)
async function loadUserProfile(user) { if (!user) return null; const snapshot = await getDoc(doc(db, 'users', user.uid)); return snapshot.exists() ? snapshot.data() : null }
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null); const [userRole, setUserRole] = useState(null); const [loading, setLoading] = useState(true)
  useEffect(() => onAuthStateChanged(auth, async (user) => { try { const profile = await loadUserProfile(user); if (user && profile?.active === false) { await signOut(auth); setCurrentUser(null); setUserRole(null) } else { setCurrentUser(user); setUserRole(profile?.role || null) } } catch (error) { console.error('Could not load user role.', error); setCurrentUser(user); setUserRole(null) } finally { setLoading(false) } }), [])
  const value = useMemo(() => ({ currentUser, userRole, loading, login: async (email, password) => { const credential = await signInWithEmailAndPassword(auth, email, password); const profile = await loadUserProfile(credential.user); if (!profile) { await signOut(auth); throw new Error('This account has not been assigned a portal role.') } if (profile.active === false) { await signOut(auth); throw new Error('This portal account has been suspended.') } setUserRole(profile.role || null); return profile.role }, logout: () => signOut(auth) }), [currentUser, userRole, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
// This hook belongs with the provider so every consumer shares the same auth contract.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error('useAuth must be used inside AuthProvider'); return context }
