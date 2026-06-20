import { firestoreService } from "./firestoreService";

const COLLECTION = "timeslots";

export const timeslotService = {

    addSlot: (data) => {
        return firestoreService.create(COLLECTION, {
            ...data,
            createdAt: new Date()
        });
    },

    getSlots: () => {
        return firestoreService.getAll(COLLECTION);
    },

    deleteSlot: (id) => {
        return firestoreService.remove(COLLECTION, id);
    }
};