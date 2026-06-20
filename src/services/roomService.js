import { firestoreService } from "./firestoreService";

const COLLECTION = "rooms";

export const roomService = {

    addRoom: (data) => {
        return firestoreService.create(COLLECTION, {
            ...data,
            createdAt: new Date()
        });
    },

    getRooms: () => {
        return firestoreService.getAll(COLLECTION);
    },

    getRoomById: (id) => {
        return firestoreService.getById(COLLECTION, id);
    },

    updateRoom: (id, data) => {
        return firestoreService.update(COLLECTION, id, data);
    },

    deleteRoom: (id) => {
        return firestoreService.remove(COLLECTION, id);
    }
};