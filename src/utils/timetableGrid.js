export const buildTimetableGrid = (timetable, slots) => {

    const grid = {};

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

    // initialize grid
    for (let slot of slots) {
        grid[slot.startTime] = {};

        for (let day of days) {
            grid[slot.startTime][day] = null;
        }
    }

    // fill grid
    for (let entry of timetable) {
        if (grid[entry.startTime]) {
            grid[entry.startTime][entry.day] = entry;
        }
    }

    return grid;
};