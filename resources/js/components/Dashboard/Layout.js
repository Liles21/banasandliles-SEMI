import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useUser } from "../../context/UserContext";

const Layout = () => {
  const navigate = useNavigate();
  const { user } = useUser();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="d-flex vh-100">
      <aside className="app-sidebar p-3">
        <div className="brand text-left mb-4">EduManage <div className="logo-sub">Profile Management</div></div>
        <ul className="nav-list nav flex-column">
          <li className="nav-item">
            <NavLink to="/" className={({isActive}) => `nav-link ${isActive? 'active': ''}`}>
              <span className="nav-icon" aria-hidden="true">{/* dashboard icon */}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor" />
                  <rect x="9" y="1" width="6" height="3" rx="1" fill="currentColor" />
                  <rect x="9" y="6" width="6" height="9" rx="1" fill="currentColor" />
                </svg>
              </span>
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/faculty" className={({isActive}) => `nav-link ${isActive? 'active': ''}`}>
              <span className="nav-icon" aria-hidden="true">{/* faculty icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z" fill="currentColor" />
                  <path d="M4 20c0-2.21 3.58-4 8-4s8 1.79 8 4v1H4v-1z" fill="currentColor" />
                </svg>
              </span>
              <span>Faculty</span>
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/students" className={({isActive}) => `nav-link ${isActive? 'active': ''}`}>
              <span className="nav-icon" aria-hidden="true">{/* students icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z" fill="currentColor" />
                  <path d="M4 21v-1c0-2.76 3.58-5 8-5s8 2.24 8 5v1H4z" fill="currentColor" />
                </svg>
              </span>
              <span>Students</span>
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/reports" className={({isActive}) => `nav-link ${isActive? 'active': ''}`}>
              <span className="nav-icon" aria-hidden="true">{/* reports icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 13h2v6H3zM7 7h2v12H7zM11 10h2v9h-2zM15 4h2v15h-2z" fill="currentColor" />
                </svg>
              </span>
              <span>Reports</span>
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/settings" className={({isActive}) => `nav-link ${isActive? 'active': ''}`}>
              <span className="nav-icon" aria-hidden="true">{/* settings icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19.14 12.94c.04-.32.06-.66.06-1s-.02-.68-.06-1l2.03-1.58a.5.5 0 00.12-.64l-1.92-3.32a.5.5 0 00-.6-.22l-2.39.96a7.007 7.007 0 00-1.7-.99l-.36-2.54A.5.5 0 0013 2h-4a.5.5 0 00-.5.43l-.36 2.54c-.6.24-1.17.55-1.7.99L3.05 6.6a.5.5 0 00-.6.22L.53 10.14a.5.5 0 00.12.64L2.68 12.4c-.04.32-.06.66-.06 1s.02.68.06 1L.65 15.98a.5.5 0 00-.12.64l1.92 3.32c.14.24.43.34.68.22l2.39-.96c.53.44 1.1.75 1.7.99l.36 2.54a.5.5 0 00.5.43h4c.24 0 .45-.17.49-.41l.36-2.54c.6-.24 1.17-.55 1.7-.99l2.39.96c.25.12.54.02.68-.22l1.92-3.32a.5.5 0 00-.12-.64l-2.03-1.58z" fill="currentColor" />
                </svg>
              </span>
              <span>Settings</span>
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/profile" className={({isActive}) => `nav-link ${isActive? 'active': ''}`}>
              <span className="nav-icon" aria-hidden="true">{/* profile icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z" fill="currentColor" />
                  <path d="M4 20v-1c0-2.76 3.58-5 8-5s8 2.24 8 5v1H4z" fill="currentColor" />
                </svg>
              </span>
              <span>My Profile</span>
            </NavLink>
          </li>
          <li className="nav-item logout-item">
            <button className="logout-btn" onClick={logout} aria-label="Logout">Logout</button>
          </li>
        </ul>
      </aside>

      <main className="flex-grow-1 p-4 bg-light overflow-auto">
        <Outlet />
      </main>

    </div>
  );
};

export default Layout;
