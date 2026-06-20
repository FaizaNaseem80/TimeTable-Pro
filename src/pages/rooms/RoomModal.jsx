import { useEffect, useState } from "react";
import { roomService } from "../../services/roomService";

const ROOM_TYPES = [
    { value: "Lecture", label: "📖 Lecture Hall", color: "#3b82f6" },
    { value: "Lab", label: "🖥️ Computer Lab", color: "#8b5cf6" },
    { value: "Seminar", label: "📋 Seminar Room", color: "#10b981" },
    { value: "Auditorium", label: "🎭 Auditorium", color: "#f59e0b" },
];

export default function RoomModal({ onClose, refresh, editData }) {
    const [form, setForm] = useState({
        name: "",
        capacity: "",
        type: "Lecture",
        building: "",
        floor: "",
    });
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editData) {
            setForm({
                name: editData.name || "",
                capacity: editData.capacity || "",
                type: editData.type || "Lecture",
                building: editData.building || "",
                floor: editData.floor || "",
            });
        }
    }, [editData]);

    const validate = () => {
        const e = {};
        if (!form.name.trim()) e.name = "Room name is required";
        if (!form.capacity || Number(form.capacity) < 1)
            e.capacity = "Valid capacity is required";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;
        setSaving(true);
        try {
            const payload = { ...form, capacity: Number(form.capacity) };
            if (editData) {
                await roomService.updateRoom(editData.id, payload);
            } else {
                await roomService.addRoom(payload);
            }
            refresh();
            onClose();
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const selectedType = ROOM_TYPES.find((t) => t.value === form.type);

    return (
        <div className="modal-backdrop">
            <div className="modal">
                <div className="modal-header">
                    <div className="modal-title">
                        {editData ? "✏️ Edit Room" : "🏫 Add Room"}
                    </div>
                    <button className="modal-close" onClick={onClose}>
                        ✕
                    </button>
                </div>

                <div className="modal-body">
                    {/* Room Name & Capacity */}
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Room Name / Number *</label>
                            <input
                                className={`form-input ${errors.name ? "error" : ""}`}
                                placeholder="e.g. CS-101, Lab-A"
                                value={form.name}
                                onChange={(e) =>
                                    setForm({ ...form, name: e.target.value })
                                }
                            />
                            {errors.name && (
                                <span className="form-error">⚠ {errors.name}</span>
                            )}
                        </div>
                        <div className="form-group">
                            <label className="form-label">Capacity (Students) *</label>
                            <input
                                type="number"
                                className={`form-input ${errors.capacity ? "error" : ""}`}
                                placeholder="e.g. 40"
                                value={form.capacity}
                                onChange={(e) =>
                                    setForm({ ...form, capacity: e.target.value })
                                }
                                min="1"
                            />
                            {errors.capacity && (
                                <span className="form-error">⚠ {errors.capacity}</span>
                            )}
                        </div>
                    </div>

                    {/* Room Type */}
                    <div className="form-group">
                        <label className="form-label">Room Type *</label>
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: 8,
                            }}
                        >
                            {ROOM_TYPES.map((rt) => (
                                <button
                                    key={rt.value}
                                    type="button"
                                    onClick={() =>
                                        setForm({ ...form, type: rt.value })
                                    }
                                    style={{
                                        padding: "10px 14px",
                                        borderRadius: "var(--radius)",
                                        border: "1px solid",
                                        borderColor:
                                            form.type === rt.value
                                                ? `${rt.color}60`
                                                : "var(--border)",
                                        background:
                                            form.type === rt.value
                                                ? `${rt.color}18`
                                                : "var(--bg-input)",
                                        color:
                                            form.type === rt.value
                                                ? rt.color
                                                : "var(--text-secondary)",
                                        fontWeight: form.type === rt.value ? 700 : 500,
                                        fontSize: 12.5,
                                        cursor: "pointer",
                                        transition: "var(--transition)",
                                        textAlign: "left",
                                    }}
                                >
                                    {rt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Building & Floor */}
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Building (Optional)</label>
                            <input
                                className="form-input"
                                placeholder="e.g. Block A, Main Building"
                                value={form.building}
                                onChange={(e) =>
                                    setForm({ ...form, building: e.target.value })
                                }
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Floor (Optional)</label>
                            <input
                                className="form-input"
                                placeholder="e.g. 1st, Ground"
                                value={form.floor}
                                onChange={(e) =>
                                    setForm({ ...form, floor: e.target.value })
                                }
                            />
                        </div>
                    </div>

                    {/* Preview */}
                    {form.name && (
                        <div
                            style={{
                                background: "rgba(255,255,255,0.02)",
                                border: "1px solid var(--border)",
                                borderRadius: "var(--radius)",
                                padding: "12px 14px",
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                            }}
                        >
                            <span style={{ fontSize: 24 }}>
                                {selectedType?.label?.split(" ")[0] || "🏫"}
                            </span>
                            <div>
                                <div
                                    style={{
                                        fontSize: 14,
                                        fontWeight: 600,
                                        color: "var(--text-primary)",
                                    }}
                                >
                                    {form.name}
                                </div>
                                <div
                                    style={{
                                        fontSize: 11,
                                        color: "var(--text-muted)",
                                    }}
                                >
                                    {form.type}
                                    {form.capacity && ` · ${form.capacity} seats`}
                                    {form.building && ` · ${form.building}`}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    <button className="btn btn-ghost" onClick={onClose}>
                        Cancel
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={handleSubmit}
                        disabled={saving}
                    >
                        {saving ? (
                            <>
                                <span className="spinner spinner-sm" />
                                Saving...
                            </>
                        ) : editData ? (
                            "💾 Update Room"
                        ) : (
                            "✅ Add Room"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}