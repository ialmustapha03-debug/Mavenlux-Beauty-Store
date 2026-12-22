/*
 * These are Firebase web app config values, never Firebase Admin secrets.
 */
importScripts('https://www.gstatic.com/firebasejs/12.0.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/12.0.0/firebase-messaging-compat.js')

firebase.initializeApp({
  apiKey: 'AIzaSyD6Jtp-4sK05D_ps8RQfN6sLJ76-bOhq2g',
  authDomain: 'mavenlux-beauty-store.firebaseapp.com',
  projectId: 'mavenlux-beauty-store',
  storageBucket: 'mavenlux-beauty-store.firebasestorage.app',
  messagingSenderId: '924003433697',
  appId: '1:924003433697:web:b3bd361776498a19aa4ba0',
})

const messaging = firebase.messaging()
messaging.onBackgroundMessage(({ notification = {} }) => {
  self.registration.showNotification(notification.title ?? 'A note from Mavenlux', {
    body: notification.body ?? 'There is an update about your order.',
    icon: '/favicon.svg',
  })
})
