import { firestoreService } from "./firestoreService";

const COLLECTION = "timetable";

export const timetableService = {

    addSlot: (data) => {
        return firestoreService.create(COLLECTION, {
            ...data,
            createdAt: new Date()
        });
    },

    getTimetable: () => {
        return firestoreService.getAll(COLLECTION);
    },

    deleteSlot: (id) => {
        return firestoreService.remove(COLLECTION, id);
    },

    clearAll: async () => {
        try {
            const slots = await timetableService.getTimetable();
            await Promise.all(slots.map(s => firestoreService.remove(COLLECTION, s.id)));
            return { success: true };
        } catch (error) {
            console.error("Error clearing timetable:", error);
            throw error;
        }
    },

    clearDepartmentTimetable: async (departmentId) => {
        try {
            const slots = await timetableService.getTimetable();
            const deptSlots = slots.filter(s => s.departmentId === departmentId);
            await Promise.all(deptSlots.map(s => firestoreService.remove(COLLECTION, s.id)));
            return { success: true };
        } catch (error) {
            console.error("Error clearing department timetable:", error);
            throw error;
        }
    }
};