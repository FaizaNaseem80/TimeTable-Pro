import { firestoreService } from "./firestoreService";

const COLLECTION = "courses";

export const courseService = {

    addCourse: (data) => {
        return firestoreService.create(COLLECTION, {
            ...data,
            studentCount: data.studentCount || 0,
            createdAt: new Date()
        });
    },

    getCourses: () => {
        return firestoreService.getAll(COLLECTION);
    },

    updateCourse: (id, data) => {
        return firestoreService.update(COLLECTION, id, data);
    },

    deleteCourse: (id) => {
        return firestoreService.remove(COLLECTION, id);
    }
};