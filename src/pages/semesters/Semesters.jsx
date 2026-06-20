import { useEffect, useState } from "react";
import { semesterService } from "../../services/semesterService";
import { departmentService } from "../../services/departmentService";
import { generateAcademicStructure } from "../../services/academicGeneratorService";

const SEM_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#3b82f6", "#ec4899", "#8b5cf6", "#14b8a6", "#ef4444"];

export default function Semesters() {
    const [semesters, setSemesters] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editData, setEditData] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [form, setForm] = useState({ name: "", number: "", departmentId: "", division: "" });
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});
    
    // Bulk structure generation states
    const [bulkOpen, setBulkOpen] = useState(false);
    const [bulkForm, setBulkForm] = useState({
        departmentName: "",
        startYear: new Date().getFullYear(),
        endYear: new Date().getFullYear() + 2,
        totalSemesters: 8,
        divisions: "A" // comma-separated divisions
    });
    const [bulkErrors, setBulkErrors] = useState({});
    const [generatingBulk, setGeneratingBulk] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        const [sem, dep] = await Promise.all([
            semesterService.getSemesters(),
            departmentService.getDepartments(),
        ]);
        setSemesters(sem);
        setDepartments(dep);
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const deptMap = Object.fromEntries(departments.map((d) => [d.id, d]));

    const openAdd = () => {
        setEditData(null);
        setForm({ name: "", number: "", departmentId: "", division: "" });
        setErrors({});
        setModalOpen(true);
    };

    const openEdit = (s) => {
        setEditData(s);
        setForm({ name: s.name || "", number: s.number || "", departmentId: s.departmentId || "", division: s.division || "" });
        setErrors({});
        setModalOpen(true);
    };

    const validate = () => {
        const e = {};
        if (!form.name.trim()) e.name = "Semester name is required";
        if (!form.departmentId) e.departmentId = "Please select a department";
        if (!form.division?.trim()) e.division = "Division is required";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSave = async () => {
        if (!validate()) return;
        setSaving(true);
        try {
            if (editData) {
                await semesterService.updateSemester(editData.id, form);
            } else {
                await semesterService.addSemester(form);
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
        await semesterService.deleteSemester(id);
        setDeleteConfirm(null);
        fetchData();
    };

    // Group semesters by department
    const grouped = {};
    semesters.forEach((s) => {
        const key = s.departmentId || "unknown";
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(s);
    });

    return (
        <div className="animate-fadeIn">
            <div className="page-header">
                <div className="page-title">
                    <h1>🎓 Semesters</h1>
                    <p>{semesters.length} semester{semesters.length !== 1 ? "s" : ""} configured</p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-ghost" onClick={() => setBulkOpen(true)}>
                        ⚡ Auto-Generate Program
                    </button>
                    <button className="btn btn-primary" onClick={openAdd}>
                        + Add Semester
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="loading-state">
                    <div className="spinner" />
                    Loading semesters...
                </div>
            ) : semesters.length === 0 ? (
                <div className="empty-state" style={{ marginTop: 60 }}>
                    <div className="empty-state-icon">🎓</div>
                    <div className="font-semibold">No semesters yet</div>
                    <div className="text-sm text-muted">Add departments first, then configure semesters</div>
                    <button className="btn btn-primary" onClick={openAdd} style={{ marginTop: 12 }}>
                        + Add Semester
                    </button>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table-styled">
                        <thead>
                            <tr>
                                <th>Semester</th>
                                <th>Number</th>
                                <th>Department</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {semesters.map((s, idx) => {
                                const dept = deptMap[s.departmentId];
                                const color = SEM_COLORS[idx % SEM_COLORS.length];
                                return (
                                    <tr key={s.id}>
                                        <td>
                                            <div className="avatar-row">
                                                <div
                                                    className="avatar"
                                                    style={{
                                                        background: `${color}18`,
                                                        border: `1px solid ${color}35`,
                                                        color,
                                                        fontSize: 13,
                                                        fontWeight: 800,
                                                    }}
                                                >
                                                    {s.number || "?"}
                                                </div>
                                                <strong style={{ fontSize: 13.5, color: "var(--text-primary)" }}>
                                                    {s.name}
                                                </strong>
                                            </div>
                                        </td>
                                        <td>
                                            <span
                                                className="badge"
                                                style={{
                                                    background: `${color}15`,
                                                    color,
                                                    border: `1px solid ${color}30`,
                                                }}
                                            >
                                                Semester {s.number || "—"}
                                            </span>
                                        </td>
                                        <td>
                                            {dept ? (
                                                <span className="badge badge-ghost" style={{
                                                    background: "rgba(255,255,255,0.05)",
                                                    color: "var(--text-secondary)",
                                                    border: "1px solid var(--border)",
                                                }}>
                                                    🏢 {dept.name}
                                                </span>
                                            ) : (
                                                <span style={{ fontSize: 12, color: "var(--danger)" }}>
                                                    ⚠ Dept not found
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button className="btn btn-sm btn-warning" onClick={() => openEdit(s)}>
                                                    ✏️ Edit
                                                </button>
                                                <button className="btn btn-sm btn-danger" onClick={() => setDeleteConfirm(s)}>
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {modalOpen && (
                <div className="modal-backdrop">
                    <div className="modal">
                        <div className="modal-header">
                            <div className="modal-title">
                                {editData ? "✏️ Edit Semester" : "🎓 Add Semester"}
                            </div>
                            <button className="modal-close" onClick={() => setModalOpen(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Semester Name *</label>
                                <input
                                    className={`form-input ${errors.name ? "error" : ""}`}
                                    placeholder="e.g. CS Semester 1, Spring 2024"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    autoFocus
                                />
                                {errors.name && <span className="form-error">⚠ {errors.name}</span>}
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Semester Number</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        placeholder="1, 2, 3..."
                                        value={form.number}
                                        onChange={(e) => setForm({ ...form, number: e.target.value })}
                                        min="1"
                                        max="12"
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Division *</label>
                                    <input
                                        className={`form-input ${errors.division ? "error" : ""}`}
                                        placeholder="e.g. A"
                                        value={form.division}
                                        onChange={(e) => setForm({ ...form, division: e.target.value })}
                                    />
                                    {errors.division && <span className="form-error">⚠ {errors.division}</span>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Department *</label>
                                    <select
                                        className={`form-select ${errors.departmentId ? "error" : ""}`}
                                        value={form.departmentId}
                                        onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map((d) => (
                                            <option key={d.id} value={d.id}>{d.name}</option>
                                        ))}
                                    </select>
                                    {errors.departmentId && <span className="form-error">⚠ {errors.departmentId}</span>}
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                                {saving ? <><span className="spinner spinner-sm" />Saving...</> : editData ? "💾 Update" : "✅ Add Semester"}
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
                        <div className="confirm-title">Delete Semester?</div>
                        <div className="confirm-desc">
                            Delete <strong>{deleteConfirm.name}</strong>? Linked courses will lose their semester assignment.
                        </div>
                        <div className="confirm-actions">
                            <button className="btn btn-ghost" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                            <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm.id)}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
            {/* Bulk Generation Modal */}
            {bulkOpen && (
                <div className="modal-backdrop">
                    <div className="modal">
                        <div className="modal-header">
                            <div className="modal-title">⚡ Auto-Generate Program Structure</div>
                            <button className="modal-close" onClick={() => { setBulkOpen(false); setBulkErrors({}); }}>✕</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Department Name *</label>
                                <input
                                    className={`form-input ${bulkErrors.departmentName ? "error" : ""}`}
                                    placeholder="e.g. Computer Science"
                                    value={bulkForm.departmentName}
                                    onChange={(e) => setBulkForm({ ...bulkForm, departmentName: e.target.value })}
                                />
                                {bulkErrors.departmentName && <span className="form-error">⚠ {bulkErrors.departmentName}</span>}
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Start Year *</label>
                                    <input
                                        type="number"
                                        className={`form-input ${bulkErrors.startYear ? "error" : ""}`}
                                        value={bulkForm.startYear}
                                        onChange={(e) => setBulkForm({ ...bulkForm, startYear: e.target.value })}
                                    />
                                    {bulkErrors.startYear && <span className="form-error">⚠ {bulkErrors.startYear}</span>}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">End Year *</label>
                                    <input
                                        type="number"
                                        className={`form-input ${bulkErrors.endYear ? "error" : ""}`}
                                        value={bulkForm.endYear}
                                        onChange={(e) => setBulkForm({ ...bulkForm, endYear: e.target.value })}
                                    />
                                    {bulkErrors.endYear && <span className="form-error">⚠ {bulkErrors.endYear}</span>}
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Total Semesters *</label>
                                <input
                                    type="number"
                                    className={`form-input ${bulkErrors.totalSemesters ? "error" : ""}`}
                                    value={bulkForm.totalSemesters}
                                    onChange={(e) => setBulkForm({ ...bulkForm, totalSemesters: e.target.value })}
                                    min="1"
                                    max="20"
                                />
                                {bulkErrors.totalSemesters && <span className="form-error">⚠ {bulkErrors.totalSemesters}</span>}
                            </div>
                            <div className="form-group">
                                <label className="form-label">Divisions (comma separated) *</label>
                                <input
                                    className={`form-input ${bulkErrors.divisions ? "error" : ""}`}
                                    placeholder="e.g. A, B, C"
                                    value={bulkForm.divisions}
                                    onChange={(e) => setBulkForm({ ...bulkForm, divisions: e.target.value })}
                                />
                                {bulkErrors.divisions && <span className="form-error">⚠ {bulkErrors.divisions}</span>}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => { setBulkOpen(false); setBulkErrors({}); }}>Cancel</button>
                            <button className="btn btn-primary" onClick={async () => {
                                const errs = {};
                                if (!bulkForm.departmentName.trim()) errs.departmentName = "Department name is required";
                                if (!bulkForm.startYear) errs.startYear = "Start year is required";
                                if (!bulkForm.endYear) errs.endYear = "End year is required";
                                if (parseInt(bulkForm.startYear) > parseInt(bulkForm.endYear)) errs.endYear = "End year must be >= start year";
                                if (!bulkForm.totalSemesters || parseInt(bulkForm.totalSemesters) <= 0) errs.totalSemesters = "Enter a valid semester count";
                                if (!bulkForm.divisions?.trim()) errs.divisions = "Divisions are required";
                                
                                if (Object.keys(errs).length > 0) {
                                    setBulkErrors(errs);
                                    return;
                                }
                                
                                setGeneratingBulk(true);
                                try {
                                    const res = await generateAcademicStructure({
                                        departmentName: bulkForm.departmentName.trim(),
                                        startYear: parseInt(bulkForm.startYear),
                                        endYear: parseInt(bulkForm.endYear),
                                        totalSemesters: parseInt(bulkForm.totalSemesters),
                                        sections: bulkForm.divisions.split(',').map(s => s.trim()).filter(Boolean)
                                    });
                                    if (res.success) {
                                        alert(`✅ Successfully generated structure for ${bulkForm.departmentName}!\nSemesters created: ${res.semestersCreated}`);
                                        setBulkOpen(false);
                                        setBulkForm({
                                            departmentName: "",
                                            startYear: new Date().getFullYear(),
                                            endYear: new Date().getFullYear() + 2,
                                            totalSemesters: 8
                                        });
                                        fetchData();
                                    } else {
                                        alert(`❌ Generation failed: ${res.error?.message || "Unknown error"}`);
                                    }
                                } catch (err) {
                                    alert(`❌ Error: ${err.message}`);
                                } finally {
                                    setGeneratingBulk(false);
                                }
                            }} disabled={generatingBulk}>
                                {generatingBulk ? <><span className="spinner spinner-sm" />Generating...</> : "🚀 Generate"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}