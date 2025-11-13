import React, { useState } from "react";
import Departments from "./Departments";
import Courses from "./Courses";
import AcademicYears from "./AcademicYears";

const Settings = () => {
  const [tab, setTab] = useState("departments");

  return (
    <div className="settings-wrapper">
      <div className="settings-header d-flex align-items-start gap-3 mb-3">
        <span className="settings-icon" aria-hidden>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 15.5A3.5 3.5 0 1 0 12 8.5a3.5 3.5 0 0 0 0 7z" fill="#f59e0b"/>
            <path d="M19.4 15a7.97 7.97 0 0 0 .1-1 7.97 7.97 0 0 0-.1-1l2.1-1.6a.5.5 0 0 0 .11-.67l-2-3.46a.5.5 0 0 0-.6-.22l-2.49 1a8.18 8.18 0 0 0-1.73-1L14.5 2.5a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 0-.5.5L8.22 6.03a8.18 8.18 0 0 0-1.73 1l-2.5-1a.5.5 0 0 0-.6.22L1.7 9.7a.5.5 0 0 0 .11.67L3.9 12a7.97 7.97 0 0 0-.1 1c0 .33.03.66.1 1L1.7 15.6a.5.5 0 0 0-.11.67l2 3.46c.14.24.44.34.69.22l2.5-1c.54.4 1.12.73 1.73 1l.78 3.53c.07.28.32.5.61.5h4c.29 0 .54-.22.61-.5l.78-3.53c.61-.27 1.19-.6 1.73-1l2.49 1c.25.12.55.02.69-.22l2-3.46a.5.5 0 0 0-.11-.67L19.4 15z" fill="#f97316" opacity="0.95"/>
          </svg>
        </span>
        <div>
          <h2 className="mb-1">System Settings</h2>
          <div className="text-muted">Manage courses, departments, and academic years</div>
        </div>
      </div>

      <div className="settings-tabs">
        <ul className="nav nav-tabs mt-2" role="tablist" aria-label="Settings Sections">
          <li className="nav-item">
            <button
              className={`nav-link ${tab === "courses" ? "active" : ""}`}
              onClick={() => setTab("courses")}
              role="tab"
              aria-selected={tab === "courses"}
            >
              <span className="me-2" aria-hidden>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 6a2 2 0 0 1 2-2h12v14H6a2 2 0 0 1-2-2V6z" stroke="currentColor" strokeWidth="1.6" fill="none"/>
                  <path d="M6 8h10M6 12h10M6 16h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                </svg>
              </span>
              Courses
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${tab === "departments" ? "active" : ""}`}
              onClick={() => setTab("departments")}
              role="tab"
              aria-selected={tab === "departments"}
            >
              <span className="me-2" aria-hidden>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 21h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                  <path d="M6 10h5v11H6zM13 6h5v15h-5z" stroke="currentColor" strokeWidth="1.6" fill="none"/>
                </svg>
              </span>
              Departments
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${tab === "academic_years" ? "active" : ""}`}
              onClick={() => setTab("academic_years")}
              role="tab"
              aria-selected={tab === "academic_years"}
            >
              <span className="me-2" aria-hidden>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M8 3v3M16 3v3M4 8h16M5 20h14a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                </svg>
              </span>
              Academic Years
            </button>
          </li>
        </ul>
      </div>

      <div className="mt-4">
        {tab === "departments" && <Departments />}
        {tab === "courses" && <Courses />}
        {tab === "academic_years" && <AcademicYears />}
      </div>
    </div>
  );
};

export default Settings;
 
