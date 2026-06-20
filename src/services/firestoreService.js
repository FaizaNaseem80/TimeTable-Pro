import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    updateDoc,
    deleteDoc,
    query,
    orderBy
} from "firebase/firestore";

import { db } from "../config/firebase";

/**
 * Generic Firestore Service
 * Reusable for all modules: teachers, rooms, departments, etc.
 */

export const firestoreService = {

    // CREATE
    async create(collectionName, data) {
        try {
            const docRef = await addDoc(collection(db, collectionName), data);
            return { id: docRef.id, ...data };
        } catch (error) {
            console.error("Create Error:", error);
            throw error;
        }
    },

    // READ ALL
    async getAll(collectionName) {
        try {
            const q = query(collection(db, collectionName), orderBy("createdAt", "desc"));
            const snapshot = await getDocs(q);

            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error("GetAll Error:", error);
            throw error;
        }
    },

    // READ ONE
    async getById(collectionName, id) {
        try {
            const docRef = doc(db, collectionName, id);
            const snapshot = await getDoc(docRef);

            return snapshot.exists()
                ? { id: snapshot.id, ...snapshot.data() }
                : null;
        } catch (error) {
            console.error("GetById Error:", error);
            throw error;
        }
    },

    // UPDATE
    async update(collectionName, id, data) {
        try {
            const docRef = doc(db, collectionName, id);
            await updateDoc(docRef, data);
            return { id, ...data };
        } catch (error) {
            console.error("Update Error:", error);
            throw error;
        }
    },

    // DELETE
    async remove(collectionName, id) {
        try {
            const docRef = doc(db, collectionName, id);
            await deleteDoc(docRef);
            return id;
        } catch (error) {
            console.error("Delete Error:", error);
            throw error;
        }
    }
};