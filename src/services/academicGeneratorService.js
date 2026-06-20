import { departmentService } from "./departmentService";
import { semesterService } from "./semesterService";

export const generateAcademicStructure = async ({
    departmentName,
    startYear,
    endYear,
    totalSemesters,
    sections = ["A"] // Default to a single division/section "A"
}) => {

    try {
        // 1. CREATE DEPARTMENT
        const dept = await departmentService.addDepartment({
            name: departmentName,
            sections: sections,
            createdAt: new Date()
        });

        let semesterCount = 0;
        let order = 1;

        // 2. LOOP YEARS
        for (let year = startYear; year <= endYear; year++) {

            if (semesterCount >= totalSemesters) break;

            // SPRING SEMESTER
            if (semesterCount < totalSemesters) {
                const semNumber = semesterCount + 1;
                for (const section of sections) {
                    const sectionName = section.trim();
                    const suffix = sectionName ? ` - Sec ${sectionName}` : "";
                    await semesterService.addSemester({
                        name: `${departmentName} - Spring ${year}${suffix}`,
                        type: "spring",
                        year,
                        number: semNumber,
                        section: sectionName,
                        order: order++,
                        departmentId: dept.id,
                        createdAt: new Date()
                    });
                }
                semesterCount++;
            }

            // FALL SEMESTER
            if (semesterCount < totalSemesters) {
                const semNumber = semesterCount + 1;
                for (const section of sections) {
                    const sectionName = section.trim();
                    const suffix = sectionName ? ` - Sec ${sectionName}` : "";
                    await semesterService.addSemester({
                        name: `${departmentName} - Fall ${year}${suffix}`,
                        type: "fall",
                        year,
                        number: semNumber,
                        section: sectionName,
                        order: order++,
                        departmentId: dept.id,
                        createdAt: new Date()
                    });
                }
                semesterCount++;
            }
        }

        return {
            success: true,
            departmentId: dept.id,
            semestersCreated: semesterCount * sections.length
        };

    } catch (error) {
        console.error("Academic Structure Generation Error:", error);
        return {
            success: false,
            error
        };
    }
};