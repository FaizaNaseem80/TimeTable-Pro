import { auth } from "../config/firebase";
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    signOut
} from "firebase/auth";

// LOGIN
export const loginUser = async (email, password) => {
    return await signInWithEmailAndPassword(auth, email, password);
};

// SIGNUP
export const signupUser = async (email, password) => {
    return await createUserWithEmailAndPassword(auth, email, password);
};

// FORGOT PASSWORD
export const resetPassword = async (email) => {
    return await sendPasswordResetEmail(auth, email);
};

// LOGOUT
export const logoutUser = async () => {
    return await signOut(auth);
};