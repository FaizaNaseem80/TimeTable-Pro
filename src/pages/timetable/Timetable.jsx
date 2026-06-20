import { useEffect, useState } from "react";
import { generateTimetable } from "../../services/timetableEngine";
import { timetableService } from "../../services/timetableService";
import { semesterService } from "../../services/semesterService";
import { teacherService } from "../../services/teacherService";
import { roomService } from "../../services/roomService";
import { departmentService } from "../../services/departmentService";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIMES = [
    "09:00", "10:00", "10:30", "11:00", "12:00", "12:30", "13:00", "13:30", "14:00", "15:00", "16:00"
];

export default function Timetable() {
    const [loading, setLoading] = useState(false);
    const [timetable, setTimetable] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [generationDeptId, setGenerationDeptId] = useState("");
    
    // Filter states
    const [selectedSemester, setSelectedSemester] = useState("");
    const [selectedTeacher, setSelectedTeacher] = useState("");
    const [selectedRoom, setSelectedRoom] = useState("");

    // Engine run details
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const loadData = async () => {
        setLoading(true);
        try {
            const [t, s, teach, r, d] = await Promise.all([
                timetableService.getTimetable(),
                semesterService.getSemesters(),
                teacherService.getTeachers(),
                roomService.getRooms(),
                departmentService.getDepartments()
            ]);
            setTimetable(t || []);
            setSemesters(s || []);
            setTeachers(teach || []);
            setRooms(r || []);
            setDepartments(d || []);
        } catch (err) {
            console.error("Error loading timetable data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleGenerate = async () => {
        if (!generationDeptId) {
            alert("Please select a department to generate its timetable.");
            return;
        }
        setLoading(true);
        setError(null);
        setResult(null);

        const res = await generateTimetable(generationDeptId);

        if (res?.success) {
            setResult(res);
            await loadData();
        } else {
            setError(res?.message || "Generation failed");
        }
        setLoading(false);
    };

    // Filter logic
    const filteredTimetable = timetable.filter(slot => {
        if (selectedSemester && slot.semesterId !== selectedSemester) return false;
        if (selectedTeacher && slot.teacherId !== selectedTeacher) return false;
        if (selectedRoom && slot.roomId !== selectedRoom) return false;
        return true;
    });

    const semMap = Object.fromEntries(semesters.map(s => [s.id, s.name]));
    const teacherMap = Object.fromEntries(teachers.map(t => [t.id, t.name]));
    const roomMap = Object.fromEntries(rooms.map(r => [r.id, r.name]));

    // Group filtered items by Day and Hour for Grid rendering
    const getGridCellItems = (day, time) => {
        return filteredTimetable.filter(item => {
            return item.day === day && item.startTime === time;
        });
    };

    // Extract unique start times from the timetable to build a dynamic grid timeline
    const activeTimes = Array.from(new Set([
        ...TIMES,
        ...timetable.map(t => t.startTime)
    ])).filter(Boolean).sort();

    return (
        <div className="animate-fadeIn" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* HEADER */}
            <div className="page-header">
                <div className="page-title">
                    <h1>📅 Weekly Timetable</h1>
                    <p>Enforcing teacher, room, and semester clash detection rules</p>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <select
                        className="form-select"
                        value={generationDeptId}
                        onChange={(e) => setGenerationDeptId(e.target.value)}
                        style={{ minWidth: 220 }}
                    >
                        <option value="">Select Department to Generate</option>
                        {departments.map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                    </select>
                    <button
                        onClick={handleGenerate}
                        disabled={loading || !generationDeptId}
                        className="btn btn-primary"
                    >
                        {loading ? (
                            <><span className="spinner spinner-sm" />Generating...</>
                        ) : (
                            "⚡ Generate Timetable"
                        )}
                    </button>
                </div>
            </div>

            {/* STATS & ERROR REPORTING */}
            {(result || error || (result?.failures?.length > 0)) && (
                <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>
                        Engine Run Report
                    </h3>
                    
                    {error && (
                        <div style={{ color: "var(--danger)", background: "rgba(239,68,68,0.1)", padding: 12, borderRadius: "var(--radius-sm)", fontSize: 13 }}>
                            ⚠️ {error}
                        </div>
                    )}

                    {result && (
                        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
                            <div style={{ background: "rgba(255,255,255,0.03)", padding: "10px 16px", borderRadius: "var(--radius-sm)" }}>
                                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Successfully Scheduled</div>
                                <div style={{ fontSize: 20, fontWeight: 800, color: "var(--success)" }}>{result.scheduledCount} sessions</div>
                            </div>
                            <div style={{ background: "rgba(255,255,255,0.03)", padding: "10px 16px", borderRadius: "var(--radius-sm)" }}>
                                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Clashes / Failed</div>
                                <div style={{ fontSize: 20, fontWeight: 800, color: result.failedCount > 0 ? "var(--warning)" : "var(--text-secondary)" }}>
                                    {result.failedCount} sessions
                                </div>
                            </div>
                        </div>
                    )}

                    {result?.failures?.length > 0 && (
                        <div style={{ marginTop: 8 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--warning)", marginBottom: 6 }}>
                                ⚠️ Scheduling Warnings ({result.failedCount}):
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 150, overflowY: "auto" }}>
                                {result.failures.map((f, i) => (
                                    <div key={i} style={{ fontSize: 12, padding: "6px 10px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: "var(--radius-sm)", color: "var(--text-secondary)" }}>
                                        <strong>{f.courseName}</strong> ({f.type || "Theory/Lab"}): <span style={{ color: "var(--text-muted)" }}>{f.reason}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* FILTERS */}
            <div className="card" style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, minWidth: 200 }}>
                    <label className="form-label" style={{ margin: 0 }}>Filter by Semester</label>
                    <select
                        className="form-select"
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value)}
                    >
                        <option value="">All Semesters</option>
                        {semesters.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </select>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, minWidth: 200 }}>
                    <label className="form-label" style={{ margin: 0 }}>Filter by Teacher</label>
                    <select
                        className="form-select"
                        value={selectedTeacher}
                        onChange={(e) => setSelectedTeacher(e.target.value)}
                    >
                        <option value="">All Teachers</option>
                        {teachers.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                    </select>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, minWidth: 200 }}>
                    <label className="form-label" style={{ margin: 0 }}>Filter by Room</label>
                    <select
                        className="form-select"
                        value={selectedRoom}
                        onChange={(e) => setSelectedRoom}
                        style={{ display: "none" }} /* react warning safe fallback */
                    />
                    <select
                        className="form-select"
                        value={selectedRoom}
                        onChange={(e) => setSelectedRoom(e.target.value)}
                    >
                        <option value="">All Rooms</option>
                        {rooms.map(r => (
                            <option key={r.id} value={r.id}>{r.name} ({r.type})</option>
                        ))}
                    </select>
                </div>
                {(selectedSemester || selectedTeacher || selectedRoom) && (
                    <button
                        className="btn btn-ghost"
                        style={{ marginTop: 20 }}
                        onClick={() => {
                            setSelectedSemester("");
                            setSelectedTeacher("");
                            setSelectedRoom("");
                        }}
                    >
                        Clear Filters
                    </button>
                )}
            </div>

            {/* TIMETABLE GRID */}
            <div className="table-container" style={{ overflowX: "auto" }}>
                <table className="table-styled" style={{ borderCollapse: "separate", borderSpacing: 2 }}>
                    <thead>
                        <tr>
                            <th style={{ width: 100, textAlign: "center", background: "rgba(255,255,255,0.03)" }}>
                                Time
                            </th>
                            {DAYS.map(day => (
                                <th key={day} style={{ textAlign: "center", minWidth: 160 }}>
                                    {day}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {activeTimes.map(time => (
                            <tr key={time}>
                                <td style={{
                                    textAlign: "center",
                                    fontWeight: 700,
                                    color: "var(--text-primary)",
                                    fontSize: 12.5,
                                    background: "rgba(255,255,255,0.02)",
                                    fontVariantNumeric: "tabular-nums"
                                }}>
                                    {time}
                                </td>
                                {DAYS.map(day => {
                                    const cellItems = getGridCellItems(day, time);
                                    return (
                                        <td key={day} style={{ verticalAlign: "top", padding: 6 }}>
                                            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                                {cellItems.map((item, idx) => {
                                                    const isLab = item.type === "Lab";
                                                    const badgeColor = isLab ? "#8b5cf6" : "#6366f1";
                                                    return (
                                                        <div
                                                            key={idx}
                                                            style={{
                                                                background: isLab ? "rgba(139,92,246,0.08)" : "rgba(99,102,241,0.08)",
                                                                borderLeft: `3px solid ${badgeColor}`,
                                                                padding: "8px 10px",
                                                                borderRadius: 4,
                                                                fontSize: 12,
                                                                lineHeight: 1.3
                                                            }}
                                                        >
                                                            <div style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: 2 }}>
                                                                {item.courseName}
                                                            </div>
                                                            <div style={{ color: "var(--text-secondary)", fontSize: 11 }}>
                                                                🏢 {semMap[item.semesterId] || "Semester"}
                                                            </div>
                                                            <div style={{ color: "var(--text-secondary)", fontSize: 11 }}>
                                                                👨‍🏫 {teacherMap[item.teacherId] || "Teacher"}
                                                            </div>
                                                            <div style={{ color: badgeColor, fontWeight: 600, fontSize: 11, marginTop: 4 }}>
                                                                🏫 Room: {item.roomName || roomMap[item.roomId] || "—"} ({item.type})
                                                            </div>
                                                            <div style={{ color: "var(--text-muted)", fontSize: 10, marginTop: 2 }}>
                                                                🕒 {item.startTime} - {item.endTime} ({item.duration}h)
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                {cellItems.length === 0 && (
                                                    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.15)", fontStyle: "italic" }}>
                                                        —
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}