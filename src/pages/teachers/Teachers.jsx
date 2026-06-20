import { useEffect, useState } from "react";
import { teacherService } from "../../services/teacherService";
import TeacherModal from "./TeacherModal";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const DAY_SHORT = { Monday: "Mon", Tuesday: "Tue", Wednesday: "Wed", Thursday: "Thu", Friday: "Fri" };
const DAY_COLORS = {
    Monday: "#6366f1", Tuesday: "#3b82f6", Wednesday: "#10b981",
    Thursday: "#f59e0b", Friday: "#ec4899",
};

export default function Teachers() {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openModal, setOpenModal] = useState(false);
    const [editData, setEditData] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [search, setSearch] = useState("");

    const fetchTeachers = async () => {
        setLoading(true);
        const data = await teacherService.getTeachers();
        setTeachers(data);
        setLoading(false);
    };

    useEffect(() => { fetchTeachers(); }, []);

    const handleAdd = () => { setEditData(null); setOpenModal(true); };
    const handleEdit = (t) => { setEditData(t); setOpenModal(true); };
    const handleDelete = async (id) => {
        await teacherService.deleteTeacher(id);
        setDeleteConfirm(null);
        fetchTeachers();
    };

    const filtered = teachers.filter(
        (t) =>
            t.name?.toLowerCase().includes(search.toLowerCase()) ||
            t.subject?.toLowerCase().includes(search.toLowerCase())
    );

    const getAvailDays = (avail) => {
        if (!avail || typeof avail !== "object") return [];
        return DAYS.filter((d) => (avail[d] || []).length > 0);
    };

    const getInitials = (name) =>
        (name || "?")
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);

    const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#3b82f6", "#ec4899", "#8b5cf6"];

    return (
        <div className="animate-fadeIn">
            <div className="page-header">
                <div className="page-title">
                    <h1>👨‍🏫 Teachers</h1>
                    <p>
                        {teachers.length} teacher{teachers.length !== 1 ? "s" : ""} registered
                    </p>
                </div>
                <button className="btn btn-primary" onClick={handleAdd}>
                    + Add Teacher
                </button>
            </div>

            {/* Search */}
            <div style={{ marginBottom: 16 }}>
                <input
                    className="form-input"
                    placeholder="🔍  Search by name or subject..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ maxWidth: 340 }}
                />
            </div>

            <div className="table-container">
                {loading ? (
                    <div className="loading-state">
                        <div className="spinner" />
                        Loading teachers...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">👨‍🏫</div>
                        <div className="font-semibold">No teachers found</div>
                        <div className="text-sm text-muted">
                            {search ? "Try a different search" : "Click 'Add Teacher' to get started"}
                        </div>
                    </div>
                ) : (
                    <table className="table-styled">
                        <thead>
                            <tr>
                                <th>Teacher</th>
                                <th>Subject</th>
                                <th>Availability</th>
                                <th>Hours/Week</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((t, idx) => {
                                const availDays = getAvailDays(t.availability);
                                const totalHours = Object.values(t.availability || {}).reduce(
                                    (s, arr) => s + (Array.isArray(arr) ? arr.length : 0), 0
                                );
                                return (
                                    <tr key={t.id}>
                                        <td>
                                            <div className="avatar-row">
                                                <div
                                                    className="avatar"
                                                    style={{
                                                        background: `linear-gradient(135deg, ${COLORS[idx % COLORS.length]}, ${COLORS[(idx + 2) % COLORS.length]})`,
                                                    }}
                                                >
                                                    {getInitials(t.name)}
                                                </div>
                                                <div className="avatar-text">
                                                    <strong>{t.name}</strong>
                                                    <span>{t.email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="badge badge-accent">
                                                {t.subject || "—"}
                                            </span>
                                        </td>
                                        <td>
                                            {availDays.length === 0 ? (
                                                <span
                                                    style={{
                                                        fontSize: 11,
                                                        color: "var(--text-muted)",
                                                    }}
                                                >
                                                    Not set
                                                </span>
                                            ) : (
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        gap: 4,
                                                        flexWrap: "wrap",
                                                    }}
                                                >
                                                    {DAYS.map((day) => {
                                                        const available = availDays.includes(day);
                                                        const slotCount = (t.availability?.[day] || []).length;
                                                        return (
                                                            <span
                                                                key={day}
                                                                title={
                                                                    available
                                                                        ? `${day}: ${slotCount} hour${slotCount !== 1 ? "s" : ""}`
                                                                        : `${day}: Unavailable`
                                                                }
                                                                style={{
                                                                    display: "inline-flex",
                                                                    alignItems: "center",
                                                                    padding: "2px 7px",
                                                                    borderRadius: 4,
                                                                    fontSize: 10,
                                                                    fontWeight: 700,
                                                                    border: "1px solid",
                                                                    borderColor: available
                                                                        ? `${DAY_COLORS[day]}40`
                                                                        : "rgba(255,255,255,0.06)",
                                                                    background: available
                                                                        ? `${DAY_COLORS[day]}18`
                                                                        : "rgba(255,255,255,0.03)",
                                                                    color: available
                                                                        ? DAY_COLORS[day]
                                                                        : "var(--text-muted)",
                                                                }}
                                                            >
                                                                {DAY_SHORT[day]}
                                                                {available && ` ·${slotCount}`}
                                                            </span>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </td>
                                        <td>
                                            <span
                                                style={{
                                                    fontSize: 13,
                                                    fontWeight: 600,
                                                    color: "var(--text-primary)",
                                                }}
                                            >
                                                {totalHours}h
                                            </span>
                                            <span
                                                style={{
                                                    fontSize: 11,
                                                    color: "var(--text-muted)",
                                                }}
                                            >
                                                {" "}
                                                / {t.maxHoursPerWeek || "—"}h max
                                            </span>
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="btn btn-sm btn-warning"
                                                    onClick={() => handleEdit(t)}
                                                >
                                                    ✏️ Edit
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => setDeleteConfirm(t)}
                                                >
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

            {/* Teacher Modal */}
            {openModal && (
                <TeacherModal
                    onClose={() => setOpenModal(false)}
                    refresh={fetchTeachers}
                    editData={editData}
                />
            )}

            {/* Delete Confirm */}
            {deleteConfirm && (
                <div className="modal-backdrop">
                    <div className="confirm-dialog">
                        <div className="confirm-icon">⚠️</div>
                        <div className="confirm-title">Delete Teacher?</div>
                        <div className="confirm-desc">
                            Are you sure you want to delete{" "}
                            <strong>{deleteConfirm.name}</strong>? This action
                            cannot be undone.
                        </div>
                        <div className="confirm-actions">
                            <button
                                className="btn btn-ghost"
                                onClick={() => setDeleteConfirm(null)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={() => handleDelete(deleteConfirm.id)}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}