import { NavLink } from "react-router-dom";

const Sidebar = () => {
    return (
        <div style={styles.sidebar}>
            <h2 style={styles.logo}>Timetable Admin</h2>

            <nav style={styles.nav}>
                <NavLink to="/" style={styles.link}>Dashboard</NavLink>
                <NavLink to="/teachers" style={styles.link}>Teachers</NavLink>
                <NavLink to="/rooms" style={styles.link}>Rooms</NavLink>
                <NavLink to="/timetable" style={styles.link}>Timetable</NavLink>
            </nav>
        </div>
    );
};

const styles = {
    sidebar: {
        width: 220,
        background: "#111827",
        color: "white",
        padding: 20,
        display: "flex",
        flexDirection: "column",
    },
    logo: {
        marginBottom: 30,
        fontSize: 18,
    },
    nav: {
        display: "flex",
        flexDirection: "column",
        gap: 10,
    },
    link: {
        color: "white",
        textDecoration: "none",
        padding: 10,
        borderRadius: 5,
    },
};

export default Sidebar;