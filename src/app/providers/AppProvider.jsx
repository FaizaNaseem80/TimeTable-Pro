import { AuthProvider } from "../../context/AuthContext";

const AppProvider = ({ children }) => {
    return <AuthProvider>{children}</AuthProvider>;
};

export default AppProvider;