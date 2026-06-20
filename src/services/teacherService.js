import { firestoreService } from "./firestoreService";

const COLLECTION = "teachers";

export const teacherService = {

    addTeacher: (data) => {
        return firestoreService.create(COLLECTION, {
            ...data,
            createdAt: new Date()
        });
    },

    getTeachers: () => {
        return firestoreService.getAll(COLLECTION);
    },

    getTeacherById: (id) => {
        return firestoreService.getById(COLLECTION, id);
    },

    updateTeacher: (id, data) => {
        return firestoreService.update(COLLECTION, id, data);
    },

    deleteTeacher: (id) => {
        return firestoreService.remove(COLLECTION, id);
    }
};