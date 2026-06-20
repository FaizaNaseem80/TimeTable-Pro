import { useEffect, useState } from "react";
import { courseService } from "../../services/courseService";
import { departmentService } from "../../services/departmentService";
import { semesterService } from "../../services/semesterService";
import { teacherService } from "../../services/teacherService";

export default function Courses() {
    const [courses, setCourses] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editData, setEditData] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [search, setSearch] = useState("");
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});
    const [newCourse, setNewCourse] = useState({
      name: "",
      teacherId: "",
      departmentId: "",
      semesterId: "",
      studentCount: 0,
      requiresLab: false,
      theoryDuration: 0, // minutes for theory session
      labDuration: 0, // minutes for lab session
      // TODO: add duration fields
    });

    const defaultForm = {
        name: "", code: "", departmentId: "",
        semesterId: "", teacherId: "", theoryHours: "3", labHours: "0", theoryTime: "", labTime: "",
        theoryDuration: "0", labDuration: "0" // minutes
    };
    const [form, setForm] = useState(defaultForm);
    const resetForm = () => {
        setForm(defaultForm);
        setErrors({});
    };

    const fetchData = async () => {
        setLoading(true);
        const [c, d, s, t] = await Promise.all([
            courseService.getCourses(),
            departmentService.getDepartments(),
            semesterService.getSemesters(),
            teacherService.getTeachers(),
        ]);
        setCourses(c);
        setDepartments(d);
        setSemesters(s);
        setTeachers(t);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const deptMap = Object.fromEntries(departments.map((d) => [d.id, d]));
    const semMap = Object.fromEntries(semesters.map((s) => [s.id, s]));
    const teacherMap = Object.fromEntries(teachers.map((t) => [t.id, t]));

    const openAdd = () => {
        setEditData(null);
        setForm(defaultForm);
        setErrors({});
        setModalOpen(true);
    };

    const openEdit = (c) => {
        setEditData(c);
        setForm({
            name: c.name || "", code: c.code || "",
            departmentId: c.departmentId || "", semesterId: c.semesterId || "",
            teacherId: c.teacherId || "",
            theoryHours: c.theoryHours !== undefined ? String(c.theoryHours) : (c.hoursPerWeek || "3"),
            labHours: c.labHours !== undefined ? String(c.labHours) : "0",
            theoryTime: c.theoryTime || "",
            labTime: c.labTime || "",
            theoryDuration: c.theoryDuration !== undefined ? String(c.theoryDuration) : "0",
            labDuration: c.labDuration !== undefined ? String(c.labDuration) : "0"
        });
        setErrors({});
        setModalOpen(true);
    };

    const validate = () => {
        const e = {};
        if (!form.name.trim()) e.name = "Course name is required";
        if (!form.semesterId) e.semesterId = "Please select a semester";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSave = async () => {
        if (!validate()) return;
        setSaving(true);
        try {
            const payload = {
                ...form,
                theoryHours: parseInt(form.theoryHours, 10) || 0,
                labHours: parseInt(form.labHours, 10) || 0,
                theoryDuration: parseInt(form.theoryDuration, 10) || 0,
                labDuration: parseInt(form.labDuration, 10) || 0,
            };
            if (editData) {
                await courseService.updateCourse(editData.id, payload);
            } else {
                await courseService.addCourse(payload);
            }
            setModalOpen(false);
            fetchData();
        } catch {
            //
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        await courseService.deleteCourse(id);
        setDeleteConfirm(null);
        fetchData();
    };

    const filtered = courses.filter(
        (c) =>
            c.name?.toLowerCase().includes(search.toLowerCase()) ||
            c.code?.toLowerCase().includes(search.toLowerCase())
    );

    // Filter semesters by selected department
    const filteredSemesters = form.departmentId
        ? semesters.filter((s) => s.departmentId === form.departmentId)
        : semesters;

    return (
        <div className="animate-fadeIn">
            <div className="page-header">
                <div className="page-title">
                    <h1>📚 Courses</h1>
                    <p>{courses.length} course{courses.length !== 1 ? "s" : ""} configured</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd}>
                    + Add Course
                </button>
            </div>

            <div style={{ marginBottom: 16 }}>
                <input
                    className="form-input"
                    placeholder="🔍  Search by name or code..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ maxWidth: 340 }}
                />
            </div>

            <div className="table-container">
                {loading ? (
                    <div className="loading-state">
                        <div className="spinner" />
                        Loading courses...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📚</div>
                        <div className="font-semibold">No courses found</div>
                        <div className="text-sm text-muted">
                            {search ? "Try a different search" : "Click 'Add Course' to get started"}
                        </div>
                    </div>
                ) : (
                    <table className="table-styled">
                        <thead>
                            <tr>
                                <th>Course</th>
                                <th>Department</th>
                                <th>Semester</th>
                                <th>Teacher</th>
                                <th>Theory / Lab Hours</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((c) => {
                                const dept = deptMap[c.departmentId];
                                const sem = semMap[c.semesterId];
                                const teacher = teacherMap[c.teacherId];
                                return (
                                    <tr key={c.id}>
                                        <td>
                                            <div>
                                                <div style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 13.5 }}>
                                                    {c.name}
                                                </div>
                                                {c.code && (
                                                    <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                                                        Code: {c.code}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <span style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                                                {dept?.name || <span style={{ color: "var(--text-muted)" }}>—</span>}
                                            </span>
                                        </td>
                                        <td>
                                            {sem ? (
                                                <span className="badge badge-success">
                                                    {sem.name}
                                                </span>
                                            ) : (
                                                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>—</span>
                                            )}
                                        </td>
                                        <td>
                                            {teacher ? (
                                                <span className="badge badge-accent">
                                                    👨‍🏫 {teacher.name}
                                                </span>
                                            ) : (
                                                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Unassigned</span>
                                            )}
                                        </td>
                                        <td>
                                            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                                                {c.theoryHours !== undefined ? c.theoryHours : (c.hoursPerWeek || 3)}h
                                                {" / "}
                                                {c.labHours !== undefined ? c.labHours : 0}h
                                            </span>
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button className="btn btn-sm btn-warning" onClick={() => openEdit(c)}>
                                                    ✏️ Edit
                                                </button>
                                                <button className="btn btn-sm btn-danger" onClick={() => setDeleteConfirm(c)}>
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal */}
            {modalOpen && (
                <div className="modal-backdrop">
                    <div className="modal modal-lg">
                        <div className="modal-header">
                            <div className="modal-title">
                                {editData ? "✏️ Edit Course" : "📚 Add Course"}
                            </div>
                            <button className="modal-close" onClick={() => setModalOpen(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Course Name *</label>
                                    <input
                                        className={`form-input ${errors.name ? "error" : ""}`}
                                        placeholder="e.g. Data Structures & Algorithms"
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        autoFocus
                                    />
                                    {errors.name && <span className="form-error">⚠ {errors.name}</span>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Course Code</label>
                                    <input
                                        className="form-input"
                                        placeholder="e.g. CS-301"
                                        value={form.code}
                                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Department</label>
                                    <select
                                        className="form-select"
                                        value={form.departmentId}
                                        onChange={(e) => setForm({ ...form, departmentId: e.target.value, semesterId: "" })}
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map((d) => (
                                            <option key={d.id} value={d.id}>{d.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Semester *</label>
                                    <select
                                        className={`form-select ${errors.semesterId ? "error" : ""}`}
                                        value={form.semesterId}
                                        onChange={(e) => setForm({ ...form, semesterId: e.target.value })}
                                    >
                                        <option value="">Select Semester</option>
                                        {filteredSemesters.map((s) => (
                                            <option key={s.id} value={s.id}>{s.name}</option>
                                        ))}
                                    </select>
                                    {errors.semesterId && <span className="form-error">⚠ {errors.semesterId}</span>}
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Assign Teacher</label>
                                    <select
                                        className="form-select"
                                        value={form.teacherId}
                                        onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                                    >
                                        <option value="">Select Teacher (Optional)</option>
                                        {teachers.map((t) => (
                                            <option key={t.id} value={t.id}>{t.name} — {t.subject}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Theory Time</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="e.g. 09:00-10:30"
                                        value={form.theoryTime}
                                        onChange={(e) => setForm({ ...form, theoryTime: e.target.value })}
                                    />
                                    <label className="form-label">Theory Duration (minutes)</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        placeholder="e.g. 90"
                                        value={form.theoryDuration}
                                        onChange={(e) => setForm({ ...form, theoryDuration: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Lab Time</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="e.g. 14:00-15:30"
                                        value={form.labTime}
                                        onChange={(e) => setForm({ ...form, labTime: e.target.value })}
                                    />
                                    <label className="form-label">Lab Duration (minutes)</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        placeholder="e.g. 90"
                                        value={form.labDuration}
                                        onChange={(e) => setForm({ ...form, labDuration: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                            <button className="btn btn-secondary" onClick={resetForm} disabled={saving}>Reset</button>
                            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                                {saving ? <><span className="spinner spinner-sm" />Saving...</> : editData ? "💾 Update Course" : "✅ Add Course"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirm */}
            {deleteConfirm && (
                <div className="modal-backdrop">
                    <div className="confirm-dialog">
                        <div className="confirm-icon">⚠️</div>
                        <div className="confirm-title">Delete Course?</div>
                        <div className="confirm-desc">
                            Delete <strong>{deleteConfirm.name}</strong>? This will remove it from the timetable engine.
                        </div>
                        <div className="confirm-actions">
                            <button className="btn btn-ghost" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                            <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm.id)}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}