import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBe69D5dh3P_fIEElUK7c3TGI0CNQ3vaO0",
    authDomain: "automated-timetable-admin.firebaseapp.com",
    projectId: "automated-timetable-admin",
    storageBucket: "automated-timetable-admin.firebasestorage.app",
    messagingSenderId: "719602625368",
    appId: "1:719602625368:web:39a81118d5958cbf53d32d",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;