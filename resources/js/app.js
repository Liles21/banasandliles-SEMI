import React from "react";
import ReactDOM from "react-dom";
import "./bootstrap";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { UserProvider } from "./context/UserContext";
import axios from "axios";

// Pages / Components
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import Layout from "./components/Dashboard/Layout";
import ProtectedRoute from "./components/ProtectedRoute.js";
import DashboardHome from "./components/Dashboard/DashboardHome";
import FacultyList from "./components/Faculty/FacultyList";
import FacultyForm from "./components/Faculty/FacultyForm";
import StudentList from "./components/Students/StudentList";
import StudentForm from "./components/Students/StudentForm";
import Reports from "./components/Reports/Reports";
import Settings from "./components/Settings/Settings";
import Profile from "./components/Profile/Profile";

// Ensure axios baseURL is set (bootstrap.js also sets it)
if (!axios.defaults.baseURL) {
	try {
		axios.defaults.baseURL = window.location.origin + "/api";
	} catch (e) {
		// ignore in non-browser environments
	}
}

const App = () => {
	return (
			<BrowserRouter>
				<UserProvider>
				<Routes>
				<Route path="/login" element={<Login />} />
				<Route path="/register" element={<Register />} />

				<Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
					<Route index element={<DashboardHome />} />
					<Route path="dashboard" element={<DashboardHome />} />

					<Route path="faculty" element={<FacultyList />} />
					<Route path="faculty/add" element={<FacultyForm />} />
					<Route path="faculty/edit/:id" element={<FacultyForm />} />

					<Route path="students" element={<StudentList />} />
					<Route path="students/add" element={<StudentForm />} />
					<Route path="students/edit/:id" element={<StudentForm />} />

					<Route path="reports" element={<Reports />} />
					<Route path="settings" element={<Settings />} />
					<Route path="profile" element={<Profile />} />
				</Route>

				<Route path="*" element={<Navigate to="/" replace />} />
					</Routes>
					</UserProvider>
		</BrowserRouter>
	);
};

// React 17 compatible mount
const rootEl = document.getElementById("app");
if (rootEl) {
	ReactDOM.render(<App />, rootEl);
}
