import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../../pages/auth/Login";
import Dashboard from "../../pages/dashboard/Dashboard";
import Teachers from "../../pages/teachers/Teachers";
import Rooms from "../../pages/rooms/Rooms";
import Timetable from "../../pages/timetable/Timetable";
import Signup from "../../pages/auth/Signup";
import ForgotPassword from "../../pages/auth/ForgotPassword";
import ProtectedRoute from "./ProtectedRoute";
import BulkAddSemesters from "../../pages/semesters/BulkAddSemesters";

const AppRouter = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/teachers"
                    element={
                        <ProtectedRoute>
                            <Teachers />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/rooms"
                    element={
                        <ProtectedRoute>
                            <Rooms />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/timetable"
                    element={
                        <ProtectedRoute>
                            <Timetable />
                        </ProtectedRoute>
                    }
                />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/semesters/bulk-add" element={<ProtectedRoute><BulkAddSemesters /></ProtectedRoute>} />
    </Routes>
        </BrowserRouter>
    );
};

export default AppRouter;