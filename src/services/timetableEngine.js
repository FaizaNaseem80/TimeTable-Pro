import { teacherService } from "./teacherService";
import { courseService } from "./courseService";
import { roomService } from "./roomService";
import { roomAllocationService } from "./roomAllocationService";
import { timeslotService } from "./timeslotGenerators";
import { timetableService } from "./timetableService";

export const generateTimetable = async (departmentId) => {
    try {
        if (!departmentId) {
            alert("❌ Please select a department first.");
            return { success: false, message: "Department not selected" };
        }

        // 1. FETCH DATA
        const allCourses = await courseService.getCourses();
        const rooms = await roomService.getRooms();
        const slots = await timeslotService.getSlots();
        const existingTimetable = await timetableService.getTimetable();
const teachers = await teacherService.getTeachers();
const teacherAvailability = {};
teachers.forEach(t => {
    teacherAvailability[t.id] = t.availability || {};
});

        // Filter courses for the selected department
        const courses = allCourses.filter(c => c.departmentId === departmentId);

        // 2. STAGE 1 VALIDATION & ERROR REPORTING
        const missingData = {
            courses: !courses || courses.length === 0,
            rooms: !rooms || rooms.length === 0,
            slots: !slots || slots.length === 0
        };

        if (missingData.courses || missingData.rooms || missingData.slots) {
            let errorMsg = "❌ Cannot generate timetable due to missing data:\n";
            if (missingData.courses) errorMsg += "- No courses found for this department\n";
            if (missingData.rooms) errorMsg += "- No rooms found in database\n";
            if (missingData.slots) errorMsg += "- No timeslots found in database\n";
            
            alert(errorMsg);
            return {
                success: false,
                message: "Missing setup data",
                missingData
            };
        }

        // 3. CLEAR PREVIOUS SCHEDULING FOR THIS DEPARTMENT ONLY
        await timetableService.clearDepartmentTimetable(departmentId);

        // 4. PREPARE TRACKING MAPS
        const getSlotKey = (slot) => slot.id || `${slot.day}-${slot.startTime}`;

        const teacherBusy = {}; // teacherId -> { slotKey: courseName }
        const roomBusy = {};    // roomId -> { slotKey: courseName }
        const semesterBusy = {}; // semesterId -> { slotKey: courseName }
        
        // Track days already used per course to distribute them evenly
        const courseDaysScheduled = {}; // courseId -> Set of days (e.g. 'Monday')

        // Preload occupancy maps with allocations from OTHER departments to prevent clashes
        const otherDeptsTimetable = existingTimetable.filter(t => t.departmentId !== departmentId);
        for (let entry of otherDeptsTimetable) {
            const slotKey = `${entry.day}-${entry.startTime}`;
            
            if (!teacherBusy[entry.teacherId]) teacherBusy[entry.teacherId] = {};
            if (!roomBusy[entry.roomId]) roomBusy[entry.roomId] = {};
            if (!semesterBusy[entry.semesterId]) semesterBusy[entry.semesterId] = {};

            teacherBusy[entry.teacherId][slotKey] = `${entry.courseName} (Other Dept)`;
            roomBusy[entry.roomId][slotKey] = `${entry.courseName} (Other Dept)`;
            semesterBusy[entry.semesterId][slotKey] = `${entry.courseName} (Other Dept)`;
        }

        const timetable = [];
        const failures = [];

        // 5. GENERATE ALL SESSION TASKS (Theory vs Lab splits)
        const sessionTasks = [];

        for (let course of courses) {
            if (!course.semesterId) {
                failures.push({
                    courseName: course.name,
                    reason: "No semester assigned to this course. Skipping."
                });
                continue;
            }

            // Determine required session durations (in hours)
            const theoryDurationMin = Number(course.theoryDuration) || 0; // minutes
            const labDurationMin = Number(course.labDuration) || 0; // minutes
            const theoryHours = theoryDurationMin / 60;
            const labHours = labDurationMin / 60;

            // Create theory session task if duration > 0
            if (theoryHours > 0) {
                sessionTasks.push({
                    course,
                    type: "Theory",
                    requiredHours: theoryHours,
                    taskId: `${course.id}-theory-0`
                });
            }

            // Create lab session task if duration > 0
            if (labHours > 0) {
                sessionTasks.push({
                    course,
                    type: "Lab",
                    requiredHours: labHours,
                    taskId: `${course.id}-lab-0`
                });
            }

            // Validate that the course has at least one session duration configured
            if (theoryHours === 0 && labHours === 0) {
                failures.push({
                    courseName: course.name,
                    reason: "Course has no theory or lab duration configured."
                });
                continue;
            }

            // NOTE: The tasks have already been created above (theory and/or lab).
            // No further per‑hour loop is needed – each task represents a single session.


            courseDaysScheduled[course.id] = new Set();
        }

        // 6. SORT TASKS (Labs first because labs are more restricted by room types, then by program/semester)
        sessionTasks.sort((a, b) => {
            if (a.type === "Lab" && b.type !== "Lab") return -1;
            if (a.type !== "Lab" && b.type === "Lab") return 1;
            return a.course.name.localeCompare(b.course.name);
        });

        // 7. CONSTRAINT-BASED SCHEDULING ALGORITHM
        for (let task of sessionTasks) {
            const { course, type } = task;
            const teacherId = course.teacherId || "unassigned-teacher";
            const semesterId = course.semesterId;

            let bestOption = null;
            let bestScore = -1;
            let clashReason = "No available slots or rooms matching constraints.";

            // Scan all slots & rooms
            for (let slot of slots) {
                const slotKey = getSlotKey(slot);
                // Ensure slot duration can accommodate required session length (in hours)
                if (task.requiredHours && slot.duration && slot.duration < task.requiredHours) {
                    continue;
                }


                // Check teacher availability (if assigned)
                if (teacherId !== "unassigned-teacher") {
                    const avail = teacherAvailability[teacherId] || {};
                    // If no availability defined, treat teacher as always available
                    if (Object.keys(avail).length > 0) {
                        const dayAvail = avail[slot.day] || [];
                        if (!dayAvail.includes(slot.startTime)) {
                            // Teacher not available at this time
                            continue;
                        }
                    }
                }

                // Apply preferred time if specified
                if (type === "Theory" && course.theoryTime) {
                    const [prefStart, prefEnd] = course.theoryTime.split("-").map(s => s.trim());
                    if (slot.startTime !== prefStart || slot.endTime !== prefEnd) {
                        continue;
                    }
                }
                if (type === "Lab" && course.labTime) {
                    const [prefStart, prefEnd] = course.labTime.split("-").map(s => s.trim());
                    if (slot.startTime !== prefStart || slot.endTime !== prefEnd) {
                        continue;
                    }
                }

                // Filter rooms by type
                // Determine eligible rooms based on type and capacity
                const eligibleRooms = roomAllocationService.getEligibleRooms(course, type, rooms);
                if (eligibleRooms.length === 0) {
                    clashReason = `No suitable room available for ${type} session`;
                    continue;
                }



                for (let room of eligibleRooms) {
                    // Check conflicts
                    const tClash = teacherId !== "unassigned-teacher" && teacherBusy[teacherId]?.[slotKey];
                    const rClash = roomBusy[room.id]?.[slotKey];
                    const sClash = semesterBusy[semesterId]?.[slotKey];

                    if (tClash || rClash || sClash) {
                        // Log specific clashes for reporting
                        const conflicts = [];
                        if (tClash) conflicts.push(`Teacher busy (${tClash})`);
                        if (rClash) conflicts.push(`Room occupied (${rClash})`);
                        if (sClash) conflicts.push(`Semester busy (${sClash})`);
                        clashReason = conflicts.join(", ");
                        continue;
                    }

                    // SCORING HEURISTICS
                    let score = 0;

                    // 1. Day variety (High priority: avoid scheduling the same course multiple times in the same day)
                    const dayAlreadyUsed = courseDaysScheduled[course.id].has(slot.day);
                    if (!dayAlreadyUsed) {
                        score += 10;
                    }

                    // 2. Morning preferences (Times before 12:00)
                    if (slot.startTime && slot.startTime < "12:00") {
                        score += 2;
                    }

                    // 3. Keep slot duration in sync if possible
                    if (slot.duration === 1.5 && type === "Theory") {
                        score += 1;
                    }

                    if (score > bestScore) {
                        bestScore = score;
                        bestOption = { slot, room, slotKey };
                    }
                }
            }

            if (bestOption) {
                const { slot, room, slotKey } = bestOption;

                // Allocate slot
                const entry = {
                    courseId: course.id,
                    courseName: course.name,
                    courseCode: course.code || "",
                    type, // "Theory" or "Lab"
                    teacherId,
                    semesterId,
                    roomId: room.id,
                    roomName: room.name,
                    day: slot.day,
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    duration: slot.duration || 1.0,
                    departmentId: course.departmentId || ""
                };

                timetable.push(entry);

                // Update busy maps
                if (!teacherBusy[teacherId]) teacherBusy[teacherId] = {};
                if (!roomBusy[room.id]) roomBusy[room.id] = {};
                if (!semesterBusy[semesterId]) semesterBusy[semesterId] = {};

                teacherBusy[teacherId][slotKey] = course.name;
                roomBusy[room.id][slotKey] = course.name;
                semesterBusy[semesterId][slotKey] = course.name;

                // Track scheduled day
                courseDaysScheduled[course.id].add(slot.day);
            } else {
                failures.push({
                    courseName: course.name,
                    type,
                    reason: clashReason
                });
            }
        }

        // 8. SAVE SUCCESSFULLY SCHEDULED SLOTS
        for (let entry of timetable) {
            await timetableService.addSlot(entry);
        }

        // 9. RETURN DETAILED STRUCTURED REPORT
        return {
            success: true,
            total: timetable.length,
            scheduledCount: timetable.length,
            failedCount: failures.length,
            failures,
            data: timetable
        };

    } catch (error) {
        console.error("❌ Scheduling Engine Exception:", error);
        alert("❌ Timetable generation failed. See console for error details.");
        return {
            success: false,
            error: error.message || error
        };
    }
};