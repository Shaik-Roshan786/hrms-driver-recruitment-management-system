import React from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import Candidates from "./pages/Candidates";
import Applications from "./pages/Applications";
import Onboarding from "./pages/Onboarding";
import Documents from "./pages/Documents";
import Reports from "./pages/Reports";
import Users from "./pages/Users";

import MainLayout from "./layouts/MainLayout";

const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem("token");

    return token
        ? children
        : <Navigate to="/" replace />;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />

                <Route
                    element={
                        <ProtectedRoute>
                            <MainLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/jobs" element={<Jobs />} />
                    <Route path="/candidates" element={<Candidates />} />
                    <Route path="/applications" element={<Applications />} />
                    <Route path="/onboarding" element={<Onboarding />} />
                    <Route path="/documents" element={<Documents />} />
                    <Route path="reports" element={<Reports />} />
                    <Route path="users" element={<Users />} />
                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/dashboard" replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
