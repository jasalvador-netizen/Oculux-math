import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Inicializar Firebase App
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Inicializar Auth y Google Provider de forma segura
let authInstance;
try {
  authInstance = getAuth(app);
} catch {
  authInstance = getAuth();
}
export const auth = authInstance;

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// Inicializar Firestore (con el databaseId correspondiente si aplica)
let dbInstance;
try {
  dbInstance = firebaseConfig.firestoreDatabaseId
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);
} catch {
  dbInstance = getFirestore(app);
}
export const db = dbInstance;

// Validar conexión con Firestore
export async function validateFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error: any) {
    if (error?.message?.includes('the client is offline')) {
      console.warn('Firebase Firestore: el cliente está offline o comprobando conectividad.');
      return false;
    }
    return true;
  }
}

// Iniciar sesión con Google mediante Firebase Auth
export async function signInWithGoogleFirebase(): Promise<FirebaseUser> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

// Cerrar sesión en Firebase
export async function logoutFirebase(): Promise<void> {
  await signOut(auth);
}

// Escuchar cambios de estado en Firebase Auth
export function onFirebaseAuthStateChange(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}
