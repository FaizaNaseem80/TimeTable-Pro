import { useEffect, useState } from "react";
import { teacherService } from "../../services/teacherService";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const DAY_FULL = {
    Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday",
    Thu: "Thursday", Fri: "Friday",
};
const TIME_SLOTS = [
    "08:00", "09:00", "10:00", "11:00",
    "12:00", "13:00", "14:00", "15:00",
    "16:00", "17:00",
];

const formatTime12 = (t) => {
    const [h] = t.split(":").map(Number);
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    return `${h12}${suffix}`;
};

// Converts { Mon: ["08:00", "09:00"] } ↔ string for legacy support
const parseAvailability = (raw) => {
    if (!raw) return {};
    if (typeof raw === "object" && !Array.isArray(raw)) return raw;
    // legacy string — return empty
    return {};
};

const serializeAvailability = (avail) => avail;

export default function TeacherModal({ onClose, refresh, editData }) {
    const [form, setForm] = useState({
        name: "",
        email: "",
        subject: "",
        maxHoursPerWeek: "20",
    });
    const [availability, setAvailability] = useState({});
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editData) {
            setForm({
                name: editData.name || "",
                email: editData.email || "",
                subject: editData.subject || "",
                maxHoursPerWeek: editData.maxHoursPerWeek || "20",
            });
            setAvailability(parseAvailability(editData.availability));
        }
    }, [editData]);

    const toggleSlot = (day, time) => {
        setAvailability((prev) => {
            const daySlots = prev[DAY_FULL[day]] || [];
            const exists = daySlots.includes(time);
            return {
                ...prev,
                [DAY_FULL[day]]: exists
                    ? daySlots.filter((t) => t !== time)
                    : [...daySlots, time],
            };
        });
    };

    const isActive = (day, time) => {
        return (availability[DAY_FULL[day]] || []).includes(time);
    };

    const selectAllDay = (day) => {
        const dayKey = DAY_FULL[day];
        const allSelected = TIME_SLOTS.every((t) =>
            (availability[dayKey] || []).includes(t)
        );
        setAvailability((prev) => ({
            ...prev,
            [dayKey]: allSelected ? [] : [...TIME_SLOTS],
        }));
    };

    const validate = () => {
        const e = {};
        if (!form.name.trim()) e.name = "Name is required";
        if (!form.email.trim()) e.email = "Email is required";
        if (!form.subject.trim()) e.subject = "Subject is required";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;
        setSaving(true);
        try {
            const payload = {
                ...form,
                availability: serializeAvailability(availability),
            };
            if (editData) {
                await teacherService.updateTeacher(editData.id, payload);
            } else {
                await teacherService.addTeacher(payload);
            }
            refresh();
            onClose();
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const totalAvailableSlots = Object.values(availability).reduce(
        (sum, arr) => sum + arr.length, 0
    );

    return (
        <div className="modal-backdrop">
            <div className="modal modal-xl">
                {/* Header */}
                <div className="modal-header">
                    <div>
                        <div className="modal-title">
                            {editData ? "✏️ Edit Teacher" : "👨‍🏫 Add Teacher"}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                            {totalAvailableSlots} available hour{totalAvailableSlots !== 1 ? "s" : ""} per week selected
                        </div>
                    </div>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <div className="modal-body">
                    {/* Basic Info */}
                    <div
                        style={{
                            background: "rgba(255,255,255,0.02)",
                            border: "1px solid var(--border)",
                            borderRadius: "var(--radius)",
                            padding: "16px",
                        }}
                    >
                        <div
                            style={{
                                fontSize: 11,
                                fontWeight: 700,
                                textTransform: "uppercase",
                                letterSpacing: "0.8px",
                                color: "var(--text-muted)",
                                marginBottom: 14,
                            }}
                        >
                            Basic Information
                        </div>
                        <div className="form-row" style={{ marginBottom: 12 }}>
                            <div className="form-group">
                                <label className="form-label">Full Name *</label>
                                <input
                                    className={`form-input ${errors.name ? "error" : ""}`}
                                    placeholder="Dr. Jane Smith"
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
                                <label className="form-label">Email *</label>
                                <input
                                    type="email"
                                    className={`form-input ${errors.email ? "error" : ""}`}
                                    placeholder="jane@university.edu"
                                    value={form.email}
                                    onChange={(e) =>
                                        setForm({ ...form, email: e.target.value })
                                    }
                                />
                                {errors.email && (
                                    <span className="form-error">⚠ {errors.email}</span>
                                )}
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Subject / Specialization *</label>
                                <input
                                    className={`form-input ${errors.subject ? "error" : ""}`}
                                    placeholder="Data Structures & Algorithms"
                                    value={form.subject}
                                    onChange={(e) =>
                                        setForm({ ...form, subject: e.target.value })
                                    }
                                />
                                {errors.subject && (
                                    <span className="form-error">⚠ {errors.subject}</span>
                                )}
                            </div>
                            <div className="form-group">
                                <label className="form-label">Max Hours / Week</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    placeholder="20"
                                    value={form.maxHoursPerWeek}
                                    onChange={(e) =>
                                        setForm({ ...form, maxHoursPerWeek: e.target.value })
                                    }
                                    min="1"
                                    max="40"
                                />
                            </div>
                        </div>
                    </div>

                    {/* ── AVAILABILITY GRID ── */}
                    <div
                        style={{
                            background: "rgba(255,255,255,0.02)",
                            border: "1px solid var(--border)",
                            borderRadius: "var(--radius)",
                            padding: "16px",
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: 14,
                            }}
                        >
                            <div>
                                <div
                                    style={{
                                        fontSize: 11,
                                        fontWeight: 700,
                                        textTransform: "uppercase",
                                        letterSpacing: "0.8px",
                                        color: "var(--text-muted)",
                                    }}
                                >
                                    Weekly Availability
                                </div>
                                <div
                                    style={{
                                        fontSize: 11,
                                        color: "var(--text-muted)",
                                        marginTop: 2,
                                    }}
                                >
                                    Click cells to toggle available hours. Click day header to select all.
                                </div>
                            </div>
                            <span className="badge badge-accent">
                                ⏰ {totalAvailableSlots}h selected
                            </span>
                        </div>

                        {/* Grid Table */}
                        <div style={{ overflowX: "auto" }}>
                            <table
                                style={{
                                    width: "100%",
                                    borderCollapse: "collapse",
                                    fontSize: 11,
                                }}
                            >
                                <thead>
                                    <tr>
                                        <th
                                            style={{
                                                width: 56,
                                                padding: "6px 8px",
                                                color: "var(--text-muted)",
                                                fontWeight: 600,
                                                textAlign: "right",
                                                fontSize: 10,
                                            }}
                                        >
                                            TIME
                                        </th>
                                        {DAYS.map((day) => {
                                            const allSel = TIME_SLOTS.every((t) =>
                                                isActive(day, t)
                                            );
                                            return (
                                                <th key={day} style={{ padding: "4px 4px 8px" }}>
                                                    <button
                                                        onClick={() => selectAllDay(day)}
                                                        style={{
                                                            width: "100%",
                                                            padding: "5px 8px",
                                                            borderRadius: "var(--radius-sm)",
                                                            border: "1px solid",
                                                            borderColor: allSel
                                                                ? "rgba(99,102,241,0.4)"
                                                                : "var(--border)",
                                                            background: allSel
                                                                ? "rgba(99,102,241,0.2)"
                                                                : "rgba(255,255,255,0.04)",
                                                            color: allSel
                                                                ? "var(--accent-light)"
                                                                : "var(--text-secondary)",
                                                            fontWeight: 700,
                                                            fontSize: 11,
                                                            cursor: "pointer",
                                                            transition: "var(--transition)",
                                                        }}
                                                    >
                                                        {day}
                                                        {allSel && " ✓"}
                                                    </button>
                                                </th>
                                            );
                                        })}
                                    </tr>
                                </thead>
                                <tbody>
                                    {TIME_SLOTS.map((time) => (
                                        <tr key={time}>
                                            <td
                                                style={{
                                                    padding: "3px 8px 3px 0",
                                                    color: "var(--text-muted)",
                                                    fontSize: 10,
                                                    fontWeight: 600,
                                                    textAlign: "right",
                                                    fontVariantNumeric: "tabular-nums",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                {formatTime12(time)}
                                            </td>
                                            {DAYS.map((day) => {
                                                const active = isActive(day, time);
                                                return (
                                                    <td
                                                        key={day}
                                                        style={{ padding: "3px 4px" }}
                                                    >
                                                        <button
                                                            onClick={() =>
                                                                toggleSlot(day, time)
                                                            }
                                                            title={`${DAY_FULL[day]} ${time}`}
                                                            style={{
                                                                width: "100%",
                                                                height: 30,
                                                                borderRadius: 5,
                                                                border: "1px solid",
                                                                borderColor: active
                                                                    ? "rgba(99,102,241,0.5)"
                                                                    : "rgba(255,255,255,0.06)",
                                                                background: active
                                                                    ? "rgba(99,102,241,0.28)"
                                                                    : "rgba(255,255,255,0.03)",
                                                                cursor: "pointer",
                                                                transition: "all 0.15s",
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                fontSize: 10,
                                                                color: active
                                                                    ? "var(--accent-light)"
                                                                    : "transparent",
                                                            }}
                                                            onMouseEnter={(e) => {
                                                                if (!active) {
                                                                    e.currentTarget.style.background =
                                                                        "rgba(99,102,241,0.1)";
                                                                    e.currentTarget.style.borderColor =
                                                                        "rgba(99,102,241,0.25)";
                                                                }
                                                            }}
                                                            onMouseLeave={(e) => {
                                                                if (!active) {
                                                                    e.currentTarget.style.background =
                                                                        "rgba(255,255,255,0.03)";
                                                                    e.currentTarget.style.borderColor =
                                                                        "rgba(255,255,255,0.06)";
                                                                }
                                                            }}
                                                        >
                                                            {active && "✓"}
                                                        </button>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Legend */}
                        <div
                            style={{
                                display: "flex",
                                gap: 16,
                                marginTop: 12,
                                fontSize: 11,
                                color: "var(--text-muted)",
                            }}
                        >
                            <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                                <span
                                    style={{
                                        width: 12,
                                        height: 12,
                                        background: "rgba(99,102,241,0.28)",
                                        border: "1px solid rgba(99,102,241,0.5)",
                                        borderRadius: 3,
                                        display: "inline-block",
                                    }}
                                />
                                Available
                            </span>
                            <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                                <span
                                    style={{
                                        width: 12,
                                        height: 12,
                                        background: "rgba(255,255,255,0.03)",
                                        border: "1px solid rgba(255,255,255,0.06)",
                                        borderRadius: 3,
                                        display: "inline-block",
                                    }}
                                />
                                Unavailable
                            </span>
                            <span style={{ marginLeft: "auto" }}>
                                Click day header to toggle all
                            </span>
                        </div>
                    </div>
                </div>

                {/* Footer */}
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
                            "💾 Update Teacher"
                        ) : (
                            "✅ Add Teacher"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}