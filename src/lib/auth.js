import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { firebaseAuth, firebaseConfigured } from './firebase'

function requireAuth() {
  if (!firebaseConfigured || !firebaseAuth) {
    throw new Error('Firebase is not configured yet. Add the VITE_FIREBASE values to your .env file.')
  }
  return firebaseAuth
}

export async function createAccount({ name, email, password }) {
  const credential = await createUserWithEmailAndPassword(requireAuth(), email, password)
  await updateProfile(credential.user, { displayName: name })
  return credential.user
}

export async function signIn(email, password) {
  const credential = await signInWithEmailAndPassword(requireAuth(), email, password)
  return credential.user
}

export function signOutUser() {
  return signOut(requireAuth())
}

export function sendPasswordReset(email) {
  return sendPasswordResetEmail(requireAuth(), email)
}

export function observeAuth(callback) {
  if (!firebaseConfigured || !firebaseAuth) {
    callback(null)
    return () => {}
  }
  return onAuthStateChanged(firebaseAuth, callback)
}
