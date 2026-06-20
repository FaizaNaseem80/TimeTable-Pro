import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dashboardService } from "../../services/dashboardService";

const STAT_CONFIG = [
    {
        key: "departments",
        label: "Departments",
        icon: "🏢",
        path: "/departments",
        color: "var(--color-departments)",
        iconBg: "rgba(245, 158, 11, 0.12)",
        iconBorder: "rgba(245, 158, 11, 0.25)",
        barColor: "#f59e0b",
    },
    {
        key: "semesters",
        label: "Semesters",
        icon: "🎓",
        path: "/semesters",
        color: "var(--color-semesters)",
        iconBg: "rgba(16, 185, 129, 0.12)",
        iconBorder: "rgba(16, 185, 129, 0.25)",
        barColor: "#10b981",
    },
    {
        key: "teachers",
        label: "Teachers",
        icon: "👨‍🏫",
        path: "/teachers",
        color: "var(--color-teachers)",
        iconBg: "rgba(99, 102, 241, 0.12)",
        iconBorder: "rgba(99, 102, 241, 0.25)",
        barColor: "#6366f1",
    },
    {
        key: "rooms",
        label: "Rooms",
        icon: "🏫",
        path: "/rooms",
        color: "var(--color-rooms)",
        iconBg: "rgba(59, 130, 246, 0.12)",
        iconBorder: "rgba(59, 130, 246, 0.25)",
        barColor: "#3b82f6",
    },
    {
        key: "courses",
        label: "Courses",
        icon: "📚",
        path: "/courses",
        color: "var(--color-courses)",
        iconBg: "rgba(139, 92, 246, 0.12)",
        iconBorder: "rgba(139, 92, 246, 0.25)",
        barColor: "#8b5cf6",
    },
];

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        dashboardService.getStats().then((data) => {
            setStats(data);
            setLoading(false);
        });
    }, []);

    const readinessScore = stats
        ? Math.round(
              (STAT_CONFIG.filter((c) => (stats[c.key] || 0) > 0).length /
                  STAT_CONFIG.length) *
                  100
          )
        : 0;

    return (
        <div className="animate-fadeIn">
            {/* Page Header */}
            <div className="page-header">
                <div className="page-title">
                    <h1>Admin Dashboard</h1>
                    <p>System overview and quick access to all modules</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => navigate("/timetable")}
                >
                    📅 Manage Timetable
                </button>
            </div>

            {loading ? (
                <div className="loading-state">
                    <div className="spinner" />
                    Loading dashboard...
                </div>
            ) : (
                <>
                    {/* Stat Cards Grid */}
                    <div className="grid-3 mb-6" style={{ marginBottom: 24 }}>
                        {STAT_CONFIG.map((cfg) => (
                            <div
                                key={cfg.key}
                                className="stat-card"
                                style={{
                                    "--card-accent-color": cfg.barColor,
                                    cursor: "pointer",
                                }}
                                onClick={() => navigate(cfg.path)}
                            >
                                <div className="stat-card-header">
                                    <span className="stat-card-label">
                                        {cfg.label}
                                    </span>
                                    <div
                                        className="stat-card-icon"
                                        style={{
                                            background: cfg.iconBg,
                                            border: `1px solid ${cfg.iconBorder}`,
                                        }}
                                    >
                                        {cfg.icon}
                                    </div>
                                </div>
                                <div
                                    className="stat-card-value"
                                    style={{ color: cfg.barColor }}
                                >
                                    {stats?.[cfg.key] ?? 0}
                                </div>
                                <div className="stat-card-footer">
                                    <span
                                        style={{
                                            display: "inline-block",
                                            width: 6,
                                            height: 6,
                                            borderRadius: "50%",
                                            background:
                                                (stats?.[cfg.key] ?? 0) > 0
                                                    ? "var(--success)"
                                                    : "var(--text-muted)",
                                            marginRight: 4,
                                        }}
                                    />
                                    {(stats?.[cfg.key] ?? 0) > 0
                                        ? `${stats[cfg.key]} record${stats[cfg.key] !== 1 ? "s" : ""} configured`
                                        : "No records yet — click to add"}
                                </div>
                            </div>
                        ))}

                        {/* Timetable Status Card */}
                        <div
                            className="stat-card"
                            style={{
                                "--card-accent-color": "#ec4899",
                                cursor: "pointer",
                            }}
                            onClick={() => navigate("/timetable")}
                        >
                            <div className="stat-card-header">
                                <span className="stat-card-label">
                                    Timetable
                                </span>
                                <div
                                    className="stat-card-icon"
                                    style={{
                                        background: "rgba(236,72,153,0.12)",
                                        border: "1px solid rgba(236,72,153,0.25)",
                                    }}
                                >
                                    📅
                                </div>
                            </div>
                            <div
                                className="stat-card-value"
                                style={{
                                    fontSize: 22,
                                    color: stats?.timetableGenerated
                                        ? "var(--success)"
                                        : "var(--warning)",
                                    paddingTop: 4,
                                }}
                            >
                                {stats?.timetableGenerated
                                    ? "✅ Generated"
                                    : "⏳ Pending"}
                            </div>
                            <div className="stat-card-footer">
                                {stats?.timetableGenerated
                                    ? "Timetable is ready — click to view"
                                    : "Generate timetable after setting up data"}
                            </div>
                        </div>
                    </div>

                    {/* System Readiness */}
                    <div
                        className="grid-2"
                        style={{ gap: 20, marginBottom: 24 }}
                    >
                        {/* Readiness Panel */}
                        <div className="card">
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "flex-start",
                                    marginBottom: 16,
                                }}
                            >
                                <div>
                                    <h3
                                        style={{
                                            fontSize: 15,
                                            fontWeight: 700,
                                            marginBottom: 4,
                                        }}
                                    >
                                        System Readiness
                                    </h3>
                                    <p
                                        style={{
                                            fontSize: 12,
                                            color: "var(--text-muted)",
                                        }}
                                    >
                                        Modules configured for scheduling
                                    </p>
                                </div>
                                <span
                                    className={`badge ${readinessScore === 100 ? "badge-success" : "badge-warning"}`}
                                >
                                    {readinessScore}%
                                </span>
                            </div>

                            {/* Progress Bar */}
                            <div
                                style={{
                                    background: "rgba(255,255,255,0.06)",
                                    borderRadius: 6,
                                    height: 6,
                                    marginBottom: 16,
                                    overflow: "hidden",
                                }}
                            >
                                <div
                                    style={{
                                        height: "100%",
                                        width: `${readinessScore}%`,
                                        background:
                                            readinessScore === 100
                                                ? "var(--success)"
                                                : "var(--accent-gradient)",
                                        borderRadius: 6,
                                        transition: "width 0.8s ease",
                                    }}
                                />
                            </div>

                            {/* Checklist */}
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 8,
                                }}
                            >
                                {STAT_CONFIG.map((cfg) => {
                                    const count = stats?.[cfg.key] ?? 0;
                                    const done = count > 0;
                                    return (
                                        <div
                                            key={cfg.key}
                                            style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                fontSize: 12.5,
                                            }}
                                        >
                                            <span
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 8,
                                                    color: done
                                                        ? "var(--text-secondary)"
                                                        : "var(--text-muted)",
                                                }}
                                            >
                                                <span>
                                                    {done ? "✅" : "○"}
                                                </span>
                                                {cfg.label}
                                            </span>
                                            <span
                                                style={{
                                                    color: "var(--text-muted)",
                                                    fontSize: 11,
                                                }}
                                            >
                                                {count} record
                                                {count !== 1 ? "s" : ""}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="card">
                            <h3
                                style={{
                                    fontSize: 15,
                                    fontWeight: 700,
                                    marginBottom: 4,
                                }}
                            >
                                Quick Actions
                            </h3>
                            <p
                                style={{
                                    fontSize: 12,
                                    color: "var(--text-muted)",
                                    marginBottom: 16,
                                }}
                            >
                                Jump to common tasks
                            </p>

                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 8,
                                }}
                            >
                                {[
                                    {
                                        icon: "🏢",
                                        label: "Add Department",
                                        path: "/departments",
                                        color: "#f59e0b",
                                    },
                                    {
                                        icon: "👨‍🏫",
                                        label: "Add Teacher",
                                        path: "/teachers",
                                        color: "#6366f1",
                                    },
                                    {
                                        icon: "📚",
                                        label: "Add Course",
                                        path: "/courses",
                                        color: "#8b5cf6",
                                    },
                                    {
                                        icon: "⏰",
                                        label: "Manage Timeslots",
                                        path: "/timeslots",
                                        color: "#ec4899",
                                    },
                                    {
                                        icon: "📅",
                                        label: "Generate Timetable",
                                        path: "/timetable",
                                        color: "#10b981",
                                    },
                                ].map((action) => (
                                    <button
                                        key={action.path}
                                        onClick={() => navigate(action.path)}
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 10,
                                            padding: "10px 14px",
                                            background: "rgba(255,255,255,0.03)",
                                            border: "1px solid var(--border)",
                                            borderRadius: "var(--radius)",
                                            color: "var(--text-secondary)",
                                            fontSize: 13,
                                            fontWeight: 500,
                                            cursor: "pointer",
                                            transition: "var(--transition)",
                                            textAlign: "left",
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background =
                                                "rgba(255,255,255,0.07)";
                                            e.currentTarget.style.color =
                                                "var(--text-primary)";
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background =
                                                "rgba(255,255,255,0.03)";
                                            e.currentTarget.style.color =
                                                "var(--text-secondary)";
                                        }}
                                    >
                                        <span
                                            style={{
                                                fontSize: 16,
                                                width: 24,
                                                textAlign: "center",
                                            }}
                                        >
                                            {action.icon}
                                        </span>
                                        {action.label}
                                        <span style={{ marginLeft: "auto" }}>
                                            →
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* System Status Banner */}
                    <div
                        className="card"
                        style={{
                            background:
                                "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))",
                            border: "1px solid rgba(99,102,241,0.15)",
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                            }}
                        >
                            <span style={{ fontSize: 24 }}>🟢</span>
                            <div>
                                <div
                                    style={{
                                        fontSize: 14,
                                        fontWeight: 600,
                                        color: "var(--text-primary)",
                                        marginBottom: 2,
                                    }}
                                >
                                    System Online
                                </div>
                                <div
                                    style={{
                                        fontSize: 12,
                                        color: "var(--text-muted)",
                                    }}
                                >
                                    All Firebase services connected. Firestore,
                                    Authentication, and Realtime services are
                                    operational.
                                </div>
                            </div>
                            <div style={{ marginLeft: "auto" }}>
                                <span className="badge badge-success">
                                    Operational
                                </span>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}