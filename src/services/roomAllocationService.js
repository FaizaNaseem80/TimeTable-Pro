import { firestoreService } from "./firestoreService";

const COLLECTION = "rooms";

export const roomAllocationService = {
    /**
     * Find the smallest suitable room for a given course session.
     * @param {Object} course - Course object, must contain studentCount.
     * @param {string} type - "Lab" or "Theory".
     * @param {Array} rooms - List of room objects from Firestore.
     * @returns {Array} Sorted array of eligible rooms (capacity >= studentCount) respecting type.
     */
    getEligibleRooms: (course, type, rooms) => {
        const requiredCapacity = course.studentCount || 0;
        // Filter by room type
        const filteredByType = rooms.filter(room => {
            if (type === "Lab") {
                return room.type === "lab" || room.type === "Lab";
            }
            // Theory or other sessions use classroom type
            return room.type !== "lab" && room.type !== "Lab";
        });
        // Filter by capacity (room must be >= required)
        const filteredByCapacity = filteredByType.filter(room => {
            return (room.capacity || 0) >= requiredCapacity;
        });
        // Sort ascending by capacity to use the smallest sufficient room
        filteredByCapacity.sort((a, b) => (a.capacity || 0) - (b.capacity || 0));
        return filteredByCapacity;
    }
};
