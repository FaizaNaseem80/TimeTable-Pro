import { firestoreService } from "./firestoreService";

const COLLECTION = "semesters";

export const semesterService = {

    addSemester: (data) => {
        return firestoreService.create(COLLECTION, {
            ...data,
            createdAt: new Date()
        });
    },

    getSemesters: () => {
        return firestoreService.getAll(COLLECTION);
    },

    updateSemester: (id, data) => {
        return firestoreService.update(COLLECTION, id, data);
    },

    deleteSemester: (id) => {
        return firestoreService.remove(COLLECTION, id);
    }
};