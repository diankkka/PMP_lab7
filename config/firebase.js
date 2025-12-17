// config/firebase.js
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyA_cORJ3s3lfVSH4x4HWL59VILeoOnZFEM",
  authDomain: "lab7-991ba.firebaseapp.com",
  databaseURL: "https://lab7-991ba-default-rtdb.firebaseio.com",
  projectId: "lab7-991ba",
  storageBucket: "lab7-991ba.appspot.com",
  messagingSenderId: "662311825528",
  appId: "1:662311825528:web:8e5111333699da36e17d8d",
};

// ⬇️ КЛЮЧОВИЙ МОМЕНТ
const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();

// ✅ Auth з persistence
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// ✅ Realtime Database
export const database = getDatabase(app);

export { app };
