import { departmentService } from "./departmentService";
import { semesterService } from "./semesterService";
import { teacherService } from "./teacherService";
import { roomService } from "./roomService";
import { courseService } from "./courseService";
import { timetableService } from "./timetableService";

export const dashboardService = {

    getStats: async () => {

        const [
            departments,
            semesters,
            teachers,
            rooms,
            courses,
            timetable
        ] = await Promise.all([
            departmentService.getDepartments(),
            semesterService.getSemesters(),
            teacherService.getTeachers(),
            roomService.getRooms(),
            courseService.getCourses(),
            timetableService.getTimetable()
        ]);

        return {
            departments: departments.length,
            semesters: semesters.length,
            teachers: teachers.length,
            rooms: rooms.length,
            courses: courses.length,
            timetableGenerated: timetable.length > 0
        };
    }
};