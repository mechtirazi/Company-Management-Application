import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import AuthProvider from "./context/auth/AuthProvider";
import { SettingsProvider } from "./context/SettingsContext";
import Tasks from "./pages/Admin/Tasks.jsx";
import Meetings from "./pages/Admin/Meetings.jsx";
import Notifications from "./pages/Admin/Notifications.jsx";
import Logs from "./pages/Admin/Logs";

import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Auth/Login";
import Register from "./pages/Admin/Register";
import Dashboard from "./pages/Admin/Dashboard";
import Departments from "./pages/Departments/Departments";
import DepartmentDetails from "./pages/Departments/DepartmentDetails";
import Users from "./pages/Admin/Users";
import Settings from "./pages/Settings/Settings";

// Manager imports
import ManagerDashboard from "./pages/Manager/Dashboard";
import ManagerTeam from "./pages/Manager/ManagerTeam";
import ManagerTaskAssign from "./pages/Manager/ManagerTaskAssign";
import ManagerNotifications from "./pages/Manager/ManagerNotifications";
import { ManagerProvider } from "./context/context/manager/ManagerProvider";

import EmployeeLayout from "./layouts/EmployeeLayout/EmployeeLayout";
import EmployeeHome from "./pages/EmployeeHome";
import MyTasks from "./pages/Employee/MyTasks";
import MyMeetings from "./pages/Employee/MyMeetings";
import EmployeeNotifications from "./pages/Employee/EmployeeNotifications";
import EmployeeProfile from "./pages/Employee/EmployeeProfile";
import AdminProfile from "./pages/Admin/AdminProfile";
import ManagerProfile from "./pages/Manager/ManagerProfile";
import ManagerProfileLayout from "./layouts/ManagerMainLayout/ManagerProfileLayout";
import AdminProfileLayout from "./layouts/AdminProfileLayout";

function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Manager and Admin Profile using EmployeeProfile */}
            <Route
              path="/manager/profile"
              element={<EmployeeProfile role="manager" />}
            />
            <Route
              path="/admin/profile"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <AdminProfileLayout>
                    <AdminProfile />
                  </AdminProfileLayout>
                </ProtectedRoute>
              }
            />

            {/* Employee Routes */}
            <Route
              path="/employee/dashboard/*"
              element={
                <ProtectedRoute roles={["Employee"]}>
                  <EmployeeLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<EmployeeHome />} />
              <Route path="tasks" element={<MyTasks />} />
              <Route path="meetings" element={<MyMeetings />} />
              <Route path="notifications" element={<EmployeeNotifications />} />
              <Route path="profile" element={<EmployeeProfile />} />
            </Route>

            {/* Manager Routes */}
            {/* Legacy/alternate paths redirect */}
            <Route
              path="/ManagerDashboard"
              element={<Navigate to="/manager/dashboard" replace />}
            />
            <Route
              path="/manager/*"
              element={
                <ProtectedRoute roles={["Manager"]}>
                  <ManagerProvider>
                    <Routes>
                      <Route path="dashboard" element={<ManagerDashboard />} />
                      <Route path="team" element={<ManagerTeam />} />
                      <Route path="tasks" element={<ManagerTaskAssign />} />
                      <Route
                        path="notifications"
                        element={<ManagerNotifications />}
                      />
                      <Route
                        path="profile"
                        element={
                          <ManagerProfileLayout>
                            <ManagerProfile />
                          </ManagerProfileLayout>
                        }
                      />
                    </Routes>
                  </ManagerProvider>
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <Users />
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments"
              element={
                <ProtectedRoute roles={["Admin", "Manager"]}>
                  <Departments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments/:id"
              element={
                <ProtectedRoute roles={["Admin", "Manager"]}>
                  <DepartmentDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                  <Settings />
               
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <AdminProfileLayout>
                    <AdminProfile />
                  </AdminProfileLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <Tasks />
                </ProtectedRoute>
              }
            />
            <Route
              path="/meetings"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <Meetings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <Notifications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/logs"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <Logs />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </SettingsProvider>
  );
}

export default App;
