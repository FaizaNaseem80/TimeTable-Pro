import { logoutUser } from "../../services/authService";
import { useNavigate } from "react-router-dom";

const Header = () => {
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logoutUser();
        navigate("/login");
    };

    return (
        <div style={styles.header}>
            <h3>Admin Panel</h3>

            <button onClick={handleLogout} style={styles.button}>
                Logout
            </button>
        </div>
    );
};

const styles = {
    header: {
        height: 60,
        background: "white",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0 20px",
        borderBottom: "1px solid #ddd",
    },
    button: {
        padding: "8px 12px",
        background: "red",
        color: "white",
        border: "none",
        borderRadius: 5,
        cursor: "pointer",
    },
};

export default Header;