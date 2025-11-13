import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";

// Pages / Components
import Login from "./Auth/Login";
import Register from "./Auth/Register";
import Layout from "./Dashboard/Layout";
import DashboardHome from "./Dashboard/DashboardHome";
import FacultyList from "./Faculty/FacultyList";
import FacultyForm from "./Faculty/FacultyForm";
import StudentList from "./Students/StudentList";
import StudentForm from "./Students/StudentForm";
import Reports from "./Reports/Reports";
import Settings from "./Settings/Settings";
import Profile from "./Profile/Profile";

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
      <Routes>
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />

        <Route path="/" element={<Layout />}>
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
    </BrowserRouter>
  );
};

export default App;
