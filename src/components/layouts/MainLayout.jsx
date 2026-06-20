import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { logoutUser } from "../../services/authService";

const NAV_ITEMS = [
    { path: "/", label: "Dashboard", icon: "📊", exact: true },
];

const DATA_NAV_ITEMS = [
    { path: "/departments", label: "Departments", icon: "🏢" },
    { path: "/semesters", label: "Semesters", icon: "🎓" },
    { path: "/teachers", label: "Teachers", icon: "👨‍🏫" },
    { path: "/rooms", label: "Rooms", icon: "🏫" },
    { path: "/courses", label: "Courses", icon: "📚" },
    { path: "/timeslots", label: "Timeslots", icon: "⏰" },
];

const SCHEDULE_NAV_ITEMS = [
    { path: "/timetable", label: "Timetable", icon: "📅" },
];

const PAGE_TITLES = {
    "/": "Dashboard",
    "/departments": "Departments",
    "/semesters": "Semesters",
    "/teachers": "Teachers",
    "/rooms": "Rooms",
    "/courses": "Courses",
    "/timeslots": "Timeslots",
    "/timetable": "Timetable",
};

export default function MainLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [time, setTime] = useState(new Date());

    // Live clock
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleLogout = async () => {
        try {
            await logoutUser();
        } catch (_) {
            localStorage.removeItem("user");
        }
        navigate("/login");
    };

    const pageTitle = PAGE_TITLES[location.pathname] || "Admin";

    const formatTime = (d) =>
        d.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        });

    const formatDate = (d) =>
        d.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
        });

    return (
        <div className="app-layout">
            {/* ── SIDEBAR ── */}
            <aside className="sidebar">
                {/* Logo */}
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">🎓</div>
                    <div className="sidebar-logo-text">
                        <span>UniScheduler</span>
                        <span>Admin Panel</span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="sidebar-nav">
                    {/* Overview */}
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.exact}
                            className={({ isActive }) =>
                                `nav-link ${isActive ? "active" : ""}`
                            }
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}

                    {/* Master Data */}
                    <div className="sidebar-section-label">Master Data</div>
                    {DATA_NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `nav-link ${isActive ? "active" : ""}`
                            }
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}

                    {/* Schedule */}
                    <div className="sidebar-section-label">Scheduling</div>
                    {SCHEDULE_NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `nav-link ${isActive ? "active" : ""}`
                            }
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                {/* Footer */}
                <div className="sidebar-footer">
                    <button className="logout-btn" onClick={handleLogout}>
                        <span className="nav-icon">🚪</span>
                        Logout
                    </button>
                </div>
            </aside>

            {/* ── MAIN AREA ── */}
            <div className="main-content-wrapper">
                {/* Header */}
                <header className="app-header">
                    <div className="header-left">
                        <div className="header-page-title">{pageTitle}</div>
                        <div className="header-breadcrumb">
                            University Timetable System · {formatDate(time)}
                        </div>
                    </div>
                    <div className="header-right">
                        <div className="header-clock">{formatTime(time)}</div>
                        <div className="header-avatar">A</div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}