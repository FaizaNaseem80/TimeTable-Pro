import { useEffect, useState } from "react";
import { timeslotService } from "../../services/timeslotGenerators";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const DAY_COLORS = {
    Monday: "#6366f1", Tuesday: "#3b82f6", Wednesday: "#10b981",
    Thursday: "#f59e0b", Friday: "#ec4899", Saturday: "#8b5cf6",
};

const formatTime12 = (time24) => {
    if (!time24) return "";
    const [h, m] = time24.split(":").map(Number);
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
};

export default function Timeslots() {
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});

    const defaultForm = { day: "Monday", startTime: "08:00", endTime: "09:00" };
    const [form, setForm] = useState(defaultForm);

    const fetchSlots = async () => {
        setLoading(true);
        const data = await timeslotService.getSlots();
        setSlots(data);
        setLoading(false);
    };

    useEffect(() => { fetchSlots(); }, []);

    const validate = () => {
        const e = {};
        if (!form.day) e.day = "Please select a day";
        if (!form.startTime) e.startTime = "Start time required";
        if (!form.endTime) e.endTime = "End time required";
        if (form.startTime && form.endTime && form.startTime >= form.endTime)
            e.endTime = "End time must be after start time";
        // Check duplicate
        const exists = slots.some(
            (s) =>
                s.day === form.day &&
                s.startTime === form.startTime
        );
        if (exists) e.startTime = "This slot already exists";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSave = async () => {
        if (!validate()) return;
        setSaving(true);
        try {
            await timeslotService.addSlot({
                day: form.day,
                startTime: form.startTime,
                endTime: form.endTime,
            });
            setModalOpen(false);
            setForm(defaultForm);
            fetchSlots();
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        await timeslotService.deleteSlot(id);
        setDeleteConfirm(null);
        fetchSlots();
    };

    // Auto-set endTime to startTime + 1hr
    const handleStartTimeChange = (val) => {
        const [h, m] = val.split(":").map(Number);
        const endH = h + 1;
        const endTime =
            endH < 24
                ? `${String(endH).padStart(2, "0")}:${String(m).padStart(2, "0")}`
                : form.endTime;
        setForm({ ...form, startTime: val, endTime });
        setErrors({});
    };

    // Group by day
    const grouped = {};
    DAYS.forEach((d) => { grouped[d] = []; });
    slots.forEach((s) => {
        if (grouped[s.day]) grouped[s.day].push(s);
        else grouped["Monday"]?.push(s);
    });

    // Sort slots within each day
    DAYS.forEach((d) => {
        grouped[d].sort((a, b) => a.startTime?.localeCompare(b.startTime));
    });

    const totalSlots = slots.length;
    const activeDays = DAYS.filter((d) => grouped[d].length > 0);

    // Bulk add weekday presets
    const bulkAddPreset = async (preset) => {
        setSaving(true);
        const times =
            preset === "1h"
                ? [
                    ["09:00", "10:00", 1.0],
                    ["10:00", "11:00", 1.0],
                    ["11:00", "12:00", 1.0],
                    ["12:00", "13:00", 1.0],
                    ["13:00", "14:00", 1.0],
                    ["14:00", "15:00", 1.0],
                    ["15:00", "16:00", 1.0],
                ]
                : [
                    ["09:00", "10:30", 1.5],
                    ["10:30", "12:00", 1.5],
                    ["12:00", "13:30", 1.5],
                    ["13:30", "15:00", 1.5],
                    ["15:00", "16:30", 1.5],
                ];

        const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

        for (const day of days) {
            for (const [startTime, endTime, duration] of times) {
                const exists = slots.some(
                    (s) => s.day === day && s.startTime === startTime
                );
                if (!exists) {
                    try {
                        await timeslotService.addSlot({ day, startTime, endTime, duration });
                    } catch (e) {
                        console.warn(`Skipping slot ${day} ${startTime} due to duplication or write retry error:`, e);
                    }
                }
            }
        }
        setSaving(false);
        fetchSlots();
    };

    return (
        <div className="animate-fadeIn">
            <div className="page-header">
                <div className="page-title">
                    <h1>⏰ Timeslots</h1>
                    <p>
                        {totalSlots} slot{totalSlots !== 1 ? "s" : ""} across {activeDays.length} day{activeDays.length !== 1 ? "s" : ""}
                    </p>
                </div>
                 <div style={{ display: "flex", gap: 8 }}>
                    <button
                        className="btn btn-ghost"
                        onClick={() => bulkAddPreset("1h")}
                        disabled={saving}
                        title="Add standard 1-hour slots Mon–Fri (09:00–16:00)"
                    >
                        ⚡ Standard Week (1h)
                    </button>
                    <button
                        className="btn btn-ghost"
                        onClick={() => bulkAddPreset("1.5h")}
                        disabled={saving}
                        title="Add standard 1.5-hour slots Mon–Fri (09:00–16:30)"
                    >
                        ⚡ Standard Week (1.5h)
                    </button>
                    <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
                        + Add Slot
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="loading-state">
                    <div className="spinner" />
                    Loading timeslots...
                </div>
            ) : totalSlots === 0 ? (
                <div className="empty-state" style={{ marginTop: 60 }}>
                    <div className="empty-state-icon">⏰</div>
                    <div className="font-semibold">No timeslots configured</div>
                    <div className="text-sm text-muted">
                        Add individual slots or use "Add Standard Week" for Mon–Fri 8AM–4PM
                    </div>
                     <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                        <button
                            className="btn btn-ghost"
                            onClick={() => bulkAddPreset("1h")}
                            disabled={saving}
                        >
                            ⚡ Standard Week (1h slots)
                        </button>
                        <button
                            className="btn btn-ghost"
                            onClick={() => bulkAddPreset("1.5h")}
                            disabled={saving}
                        >
                            ⚡ Standard Week (1.5h slots)
                        </button>
                        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
                            + Add Custom Slot
                        </button>
                    </div>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    {DAYS.filter((d) => grouped[d].length > 0).map((day) => {
                        const color = DAY_COLORS[day];
                        return (
                            <div key={day} className="card" style={{ padding: 0, overflow: "hidden" }}>
                                {/* Day Header */}
                                <div
                                    style={{
                                        padding: "12px 20px",
                                        background: `${color}12`,
                                        borderBottom: "1px solid var(--border)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                    }}
                                >
                                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                        <div
                                            style={{
                                                width: 8,
                                                height: 8,
                                                borderRadius: "50%",
                                                background: color,
                                            }}
                                        />
                                        <span
                                            style={{
                                                fontSize: 14,
                                                fontWeight: 700,
                                                color: "var(--text-primary)",
                                            }}
                                        >
                                            {day}
                                        </span>
                                    </div>
                                    <span className="badge" style={{
                                        background: `${color}15`,
                                        color,
                                        border: `1px solid ${color}30`,
                                    }}>
                                        {grouped[day].length} slot{grouped[day].length !== 1 ? "s" : ""}
                                    </span>
                                </div>

                                {/* Slots */}
                                <div
                                    style={{
                                        display: "flex",
                                        flexWrap: "wrap",
                                        gap: 8,
                                        padding: "14px 20px",
                                    }}
                                >
                                    {grouped[day].map((slot) => (
                                        <div
                                            key={slot.id}
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 8,
                                                padding: "7px 12px",
                                                background: "rgba(255,255,255,0.04)",
                                                border: "1px solid var(--border)",
                                                borderRadius: "var(--radius-sm)",
                                                fontSize: 12.5,
                                                fontWeight: 600,
                                                color: "var(--text-secondary)",
                                                fontVariantNumeric: "tabular-nums",
                                            }}
                                        >
                                            <span style={{ fontSize: 13 }}>🕐</span>
                                            {formatTime12(slot.startTime)} – {formatTime12(slot.endTime)}
                                            <button
                                                onClick={() => setDeleteConfirm(slot)}
                                                style={{
                                                    marginLeft: 4,
                                                    background: "none",
                                                    border: "none",
                                                    color: "var(--text-muted)",
                                                    cursor: "pointer",
                                                    padding: "0 2px",
                                                    fontSize: 12,
                                                    transition: "color 0.15s",
                                                    lineHeight: 1,
                                                }}
                                                title="Delete slot"
                                                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--danger)")}
                                                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add Slot Modal */}
            {modalOpen && (
                <div className="modal-backdrop">
                    <div className="modal">
                        <div className="modal-header">
                            <div className="modal-title">⏰ Add Timeslot</div>
                            <button className="modal-close" onClick={() => { setModalOpen(false); setErrors({}); }}>✕</button>
                        </div>
                        <div className="modal-body">
                            {/* Day Selector */}
                            <div className="form-group">
                                <label className="form-label">Day *</label>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                                    {DAYS.map((d) => {
                                        const color = DAY_COLORS[d];
                                        const sel = form.day === d;
                                        return (
                                            <button
                                                key={d}
                                                type="button"
                                                onClick={() => setForm({ ...form, day: d })}
                                                style={{
                                                    padding: "7px 14px",
                                                    borderRadius: "var(--radius-sm)",
                                                    border: "1px solid",
                                                    borderColor: sel ? `${color}50` : "var(--border)",
                                                    background: sel ? `${color}18` : "var(--bg-input)",
                                                    color: sel ? color : "var(--text-secondary)",
                                                    fontWeight: sel ? 700 : 500,
                                                    fontSize: 12.5,
                                                    cursor: "pointer",
                                                    transition: "var(--transition)",
                                                }}
                                            >
                                                {d.slice(0, 3)}
                                            </button>
                                        );
                                    })}
                                </div>
                                {errors.day && <span className="form-error">⚠ {errors.day}</span>}
                            </div>

                            {/* Time Pickers */}
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">
                                        🕐 Start Time *
                                    </label>
                                    <input
                                        type="time"
                                        className={`form-input ${errors.startTime ? "error" : ""}`}
                                        value={form.startTime}
                                        onChange={(e) => handleStartTimeChange(e.target.value)}
                                        style={{ fontSize: 16, cursor: "pointer" }}
                                    />
                                    {errors.startTime && (
                                        <span className="form-error">⚠ {errors.startTime}</span>
                                    )}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">
                                        🕑 End Time *
                                    </label>
                                    <input
                                        type="time"
                                        className={`form-input ${errors.endTime ? "error" : ""}`}
                                        value={form.endTime}
                                        onChange={(e) => {
                                            setForm({ ...form, endTime: e.target.value });
                                            setErrors({});
                                        }}
                                        style={{ fontSize: 16, cursor: "pointer" }}
                                    />
                                    {errors.endTime && (
                                        <span className="form-error">⚠ {errors.endTime}</span>
                                    )}
                                </div>
                            </div>

                            {/* Preview */}
                            {form.startTime && form.endTime && !errors.startTime && !errors.endTime && (
                                <div
                                    style={{
                                        background: `${DAY_COLORS[form.day]}10`,
                                        border: `1px solid ${DAY_COLORS[form.day]}25`,
                                        borderRadius: "var(--radius)",
                                        padding: "12px 16px",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 10,
                                    }}
                                >
                                    <span style={{ fontSize: 20 }}>🕐</span>
                                    <div>
                                        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>
                                            {form.day}
                                        </div>
                                        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                                            {formatTime12(form.startTime)} → {formatTime12(form.endTime)}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-ghost" onClick={() => { setModalOpen(false); setErrors({}); }}>
                                Cancel
                            </button>
                            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                                {saving ? <><span className="spinner spinner-sm" />Adding...</> : "✅ Add Slot"}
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
                        <div className="confirm-title">Delete Timeslot?</div>
                        <div className="confirm-desc">
                            Delete{" "}
                            <strong>
                                {deleteConfirm.day} {formatTime12(deleteConfirm.startTime)}
                            </strong>
                            ? This slot will no longer be available for scheduling.
                        </div>
                        <div className="confirm-actions">
                            <button className="btn btn-ghost" onClick={() => setDeleteConfirm(null)}>
                                Cancel
                            </button>
                            <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm.id)}>
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
