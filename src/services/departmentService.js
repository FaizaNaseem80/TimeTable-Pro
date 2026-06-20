import { firestoreService } from "./firestoreService";

const COLLECTION = "departments";

export const departmentService = {

    // ➕ Create Department
    addDepartment: (data) => {
        return firestoreService.create(COLLECTION, {
            name: data.name,
            sections: data.sections || [],
            createdAt: new Date()
        });
    },

    // 📥 Get All Departments
    getDepartments: () => {
        return firestoreService.getAll(COLLECTION);
    },

    // 🔍 Get Single Department
    getDepartmentById: (id) => {
        return firestoreService.getById(COLLECTION, id);
    },

    // ✏️ Update Department
    updateDepartment: (id, data) => {
        return firestoreService.update(COLLECTION, id, {
            name: data.name
        });
    },

    // 🗑️ Delete Department
    deleteDepartment: (id) => {
        return firestoreService.remove(COLLECTION, id);
    }
};