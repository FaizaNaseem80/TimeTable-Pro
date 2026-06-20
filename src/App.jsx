import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./components/layouts/MainLayout";

import Dashboard from "./pages/dashboard/Dashboard";
import Teachers from "./pages/teachers/Teachers";
import Rooms from "./pages/rooms/Rooms";
import Departments from "./pages/departments/Departments";
import Semesters from "./pages/semesters/Semesters";
import Courses from "./pages/courses/Courses";
import Timeslots from "./pages/timeslots/Timeslots";
import Timetable from "./pages/timetable/Timetable";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ForgotPassword from "./pages/auth/ForgotPassword";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* AUTH */}
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* MAIN APP */}
                <Route path="/" element={<MainLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="teachers" element={<Teachers />} />
                    <Route path="rooms" element={<Rooms />} />
                    <Route path="departments" element={<Departments />} />
                    <Route path="semesters" element={<Semesters />} />
                    <Route path="courses" element={<Courses />} />
                    <Route path="timeslots" element={<Timeslots />} />
                    <Route path="timetable" element={<Timetable />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}