import { useEffect, useState } from "react";
import { departmentService } from "../../services/departmentService";

export default function Departments() {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editData, setEditData] = useState(null);
    const [formName, setFormName] = useState("");
    const [formCode, setFormCode] = useState("");
    const [saving, setSaving] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [error, setError] = useState("");

    const DEPT_COLORS = [
        "#6366f1", "#10b981", "#f59e0b", "#3b82f6",
        "#ec4899", "#8b5cf6", "#14b8a6", "#ef4444",
    ];

    const fetchData = async () => {
        setLoading(true);
        const data = await departmentService.getDepartments();
        setDepartments(data);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const openAdd = () => {
        setEditData(null);
        setFormName("");
        setFormCode("");
        setError("");
        setModalOpen(true);
    };

    const openEdit = (d) => {
        setEditData(d);
        setFormName(d.name);
        setFormCode(d.code || "");
        setError("");
        setModalOpen(true);
    };

    const handleSave = async () => {
        if (!formName.trim()) { setError("Department name is required"); return; }
        setSaving(true);
        try {
            if (editData) {
                await departmentService.updateDepartment(editData.id, {
                    name: formName.trim(),
                    code: formCode.trim(),
                });
            } else {
                await departmentService.addDepartment({
                    name: formName.trim(),
                    code: formCode.trim(),
                });
            }
            setModalOpen(false);
            fetchData();
        } catch (err) {
            setError("Something went wrong. Try again.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        await departmentService.deleteDepartment(id);
        setDeleteConfirm(null);
        fetchData();
    };

    const getInitials = (name) =>
        (name || "?")
            .split(" ")
            .map((w) => w[0])
            .join("")
            .toUpperCase()
            .slice(0, 3);

    return (
        <div className="animate-fadeIn">
            <div className="page-header">
                <div className="page-title">
                    <h1>🏢 Departments</h1>
                    <p>{departments.length} department{departments.length !== 1 ? "s" : ""} configured</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd}>
                    + Add Department
                </button>
            </div>

            {loading ? (
                <div className="loading-state">
                    <div className="spinner" />
                    Loading departments...
                </div>
            ) : departments.length === 0 ? (
                <div className="empty-state" style={{ marginTop: 60 }}>
                    <div className="empty-state-icon">🏢</div>
                    <div className="font-semibold">No departments yet</div>
                    <div className="text-sm text-muted">
                        Add your first department to get started
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={openAdd}
                        style={{ marginTop: 12 }}
                    >
                        + Add Department
                    </button>
                </div>
            ) : (
                <div className="grid-auto">
                    {departments.map((d, idx) => {
                        const color = DEPT_COLORS[idx % DEPT_COLORS.length];
                        return (
                            <div
                                key={d.id}
                                className="card"
                                style={{
                                    borderTop: `3px solid ${color}`,
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 14,
                                }}
                            >
                                {/* Icon + Name */}
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 12,
                                    }}
                                >
                                    <div
                                        style={{
                                            width: 44,
                                            height: 44,
                                            borderRadius: "var(--radius)",
                                            background: `${color}18`,
                                            border: `1px solid ${color}35`,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            fontSize: 13,
                                            fontWeight: 800,
                                            color,
                                            flexShrink: 0,
                                        }}
                                    >
                                        {getInitials(d.name)}
                                    </div>
                                    <div>
                                        <div
                                            style={{
                                                fontSize: 14,
                                                fontWeight: 700,
                                                color: "var(--text-primary)",
                                                lineHeight: 1.3,
                                            }}
                                        >
                                            {d.name}
                                        </div>
                                        {d.code && (
                                            <div
                                                style={{
                                                    fontSize: 11,
                                                    color: "var(--text-muted)",
                                                    marginTop: 2,
                                                }}
                                            >
                                                Code: {d.code}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div
                                    style={{
                                        display: "flex",
                                        gap: 8,
                                        marginTop: "auto",
                                    }}
                                >
                                    <button
                                        className="btn btn-sm btn-warning"
                                        style={{ flex: 1, justifyContent: "center" }}
                                        onClick={() => openEdit(d)}
                                    >
                                        ✏️ Edit
                                    </button>
                                    <button
                                        className="btn btn-sm btn-danger"
                                        style={{ flex: 1, justifyContent: "center" }}
                                        onClick={() => setDeleteConfirm(d)}
                                    >
                                        🗑️ Delete
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add/Edit Modal */}
            {modalOpen && (
                <div className="modal-backdrop">
                    <div className="modal">
                        <div className="modal-header">
                            <div className="modal-title">
                                {editData ? "✏️ Edit Department" : "🏢 Add Department"}
                            </div>
                            <button
                                className="modal-close"
                                onClick={() => setModalOpen(false)}
                            >
                                ✕
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Department Name *</label>
                                <input
                                    className={`form-input ${error ? "error" : ""}`}
                                    placeholder="e.g. Computer Science"
                                    value={formName}
                                    onChange={(e) => {
                                        setFormName(e.target.value);
                                        setError("");
                                    }}
                                    autoFocus
                                />
                                {error && (
                                    <span className="form-error">⚠ {error}</span>
                                )}
                            </div>
                            <div className="form-group">
                                <label className="form-label">Department Code (Optional)</label>
                                <input
                                    className="form-input"
                                    placeholder="e.g. CS, EE, ME"
                                    value={formCode}
                                    onChange={(e) => setFormCode(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                className="btn btn-ghost"
                                onClick={() => setModalOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <span className="spinner spinner-sm" />
                                        Saving...
                                    </>
                                ) : editData ? (
                                    "💾 Update"
                                ) : (
                                    "✅ Add Department"
                                )}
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
                        <div className="confirm-title">Delete Department?</div>
                        <div className="confirm-desc">
                            Delete <strong>{deleteConfirm.name}</strong>? All linked
                            semesters and courses may be affected.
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