import { getMessaging, getToken, isSupported } from 'firebase/messaging'
import { firebaseAuth } from './firebase'
import { storeApi } from './api'

export async function enableOrderNotifications() {
  if (!firebaseAuth?.currentUser) throw new Error('Sign in before enabling order notifications.')
  if (!('Notification' in window) || !(await isSupported())) {
    throw new Error('Push notifications are not supported by this browser.')
  }
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') throw new Error('Notification permission was not granted.')

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY
  if (!vapidKey) throw new Error('Add VITE_FIREBASE_VAPID_KEY to your .env file to enable notifications.')
  const serviceWorkerRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js')
  const token = await getToken(getMessaging(firebaseAuth.app), { vapidKey, serviceWorkerRegistration })
  if (!token) throw new Error('Firebase did not return a notification token.')
  await storeApi.saveNotificationToken(token)
  return true
}
