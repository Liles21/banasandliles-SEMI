import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
// import { Link } from "react-router-dom";
import FacultyForm from "./FacultyForm";
import { confirmDelete, successAlert, errorAlert } from "../utils/alerts";

const FacultyList = () => {
  const [faculties, setFaculties] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  // refs used to prevent overlapping requests and implement simple backoff on 429
  const loadingRef = useRef(false);
  const backoffRef = useRef(null);

  const loadData = async (pg = 1, q = "") => {
    if (loadingRef.current) return;
    // If we're in a backoff period after a 429, block requests until it expires
    if (backoffRef.current && Date.now() < backoffRef.current) {
      const secs = Math.ceil((backoffRef.current - Date.now()) / 1000);
      errorAlert(`(429) Too Many Attempts. Try again in ${secs} second(s).`);
      return;
    }

    loadingRef.current = true;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }
      const headers = { Authorization: `Bearer ${token}` };
      // use relative URL (axios.defaults.baseURL is set in bootstrap.js)
  const params = new URLSearchParams();
    params.set('page', pg);
    if (q) params.set('search', q);
    if (selectedDepartment) params.set('department_id', selectedDepartment);
  if (selectedCourse) params.set('major_id', selectedCourse);
    const base = showArchived ? '/faculties/archived' : '/faculties';
    const res = await axios.get(base + '?' + params.toString(), { headers });
      setFaculties(res.data.data || res.data || []);
      if (res.data && res.data.meta) setLastPage(res.data.meta.last_page);
      setPage(pg);
    } catch (err) {
      console.error("Failed to load faculties:", err, err.response && err.response.data);
      // If we're being rate-limited by the server, set a short client-side backoff
      if (err.response && err.response.status === 429) {
        // block for 30 seconds
        backoffRef.current = Date.now() + 30 * 1000;
        errorAlert(`(429) Too Many Attempts. Please wait 30 seconds before retrying.`);
        return;
      }
      if (err.response && err.response.status === 401) {
        // token invalid/expired - clear and redirect to login
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }
      const status = err.response?.status;
      const data = err.response?.data;
      const msg = (data && (data.message || JSON.stringify(data))) || err.message || "Failed to load data.";
      errorAlert(`(${status || "err"}) ${msg}`);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // load departments for dropdown
    axios.get('/departments').then(r => setDepartments(r.data)).catch(()=>{});
    // initial courses load (unfiltered)
    axios.get('/courses').then(r => setCourses(r.data)).catch(()=>{});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // reload when toggling archived view
    loadData(1, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showArchived]);

  useEffect(() => {
    loadData(1, search);
    // refetch courses limited to selected department (or all if cleared)
    const params = new URLSearchParams();
    if (selectedDepartment) params.set('department_id', selectedDepartment);
    axios.get('/courses' + (params.toString() ? ('?' + params.toString()) : ''))
      .then(r => setCourses(r.data))
      .catch(()=>{});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDepartment, selectedCourse]);

  // Archive (soft-delete) when viewing active list; restore/force when viewing archived
  const handleArchive = async (id) => {
    if (!window.confirm("Archive this faculty?")) return;
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }
      await axios.post(`/faculties/${id}/archive`, {}, { headers: { Authorization: `Bearer ${token}` } });
      successAlert("Faculty archived");
      loadData(page);
    } catch (err) {
      console.error("Failed to archive faculty:", err);
      const msg = err.response?.data?.message || err.message || "Failed to archive.";
      errorAlert(msg);
    }
  };

  const handleRestore = async (id) => {
    if (!window.confirm("Restore this faculty?")) return;
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }
      await axios.post(`/faculties/${id}/restore`, {}, { headers: { Authorization: `Bearer ${token}` } });
      successAlert("Faculty restored");
      loadData(page);
    } catch (err) {
      console.error("Failed to restore faculty:", err);
      const msg = err.response?.data?.message || err.message || "Failed to restore.";
      errorAlert(msg);
    }
  };

  const handleForceDelete = async (id) => {
    const ok = await confirmDelete("Permanently delete faculty?", "This will remove the record permanently.");
    if (!ok) return;
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }
      await axios.delete(`/faculties/${id}/force`, { headers: { Authorization: `Bearer ${token}` } });
      successAlert("Faculty permanently deleted");
      loadData(page);
    } catch (err) {
      console.error("Failed to permanently delete faculty:", err);
      const msg = err.response?.data?.message || err.message || "Failed to delete permanently.";
      errorAlert(msg);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadData(1, search);
  };

  const openAdd = () => {
    setEditId(null);
    setShowForm(true);
  };

  const openEdit = (id) => {
    setEditId(id);
    setShowForm(true);
  };

  const handleCloseForm = (didChange = false) => {
    setShowForm(false);
    setEditId(null);
    if (didChange) {
      loadData(page, search);
    }
  };

  return (
    <>
    <div className="faculty-page">
      <div className="d-flex justify-content-between align-items-start mb-3 faculty-header">
        <div>
          <h2 className="mb-0 d-flex align-items-center"><span className="me-2" aria-hidden>👥</span>Faculty Management</h2>
          <div className="text-muted">Manage faculty members and their information</div>
        </div>

        <div>
          <button className={`btn ${showArchived ? 'btn-secondary' : 'btn-outline-secondary'} me-2`} onClick={() => setShowArchived(!showArchived)}>
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
          {!showArchived && (
            <button className="btn btn-add-student ms-2" onClick={openAdd}>+ Add Faculty</button>
          )}
        </div>
      </div>

      <div className="card p-3 mb-4 search-panel">
        <div className="d-flex align-items-center">
          <div className="flex-grow-1 search-input-wrapper">
            <span className="search-icon" aria-hidden></span>
            <input
              className="form-control search-input"
              placeholder="Search faculty by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); loadData(1, search); } }}
            />
          </div>
          <div className="ms-3 d-flex align-items-center">
            <div className="filter-select me-2">
              <span className="fs-icon" aria-hidden></span>
              <select className="form-select" value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
                <option value="">All Courses</option>
                {courses.map(c => (<option key={c.id} value={c.id}>{c.title || c.name}</option>))}
              </select>
              <span className="fs-caret" aria-hidden></span>
            </div>
            <div className="filter-select">
              <span className="fs-icon" aria-hidden></span>
              <select className="form-select" value={selectedDepartment} onChange={e => setSelectedDepartment(e.target.value)}>
                <option value="">All Departments</option>
                {departments.map(d => (<option key={d.id} value={d.id}>{d.name}</option>))}
              </select>
              <span className="fs-caret" aria-hidden></span>
            </div>
            {/* Removed explicit Search button; typing Enter in input still triggers search */}
          </div>
        </div>
        <div className="mt-2 text-purple small">{faculties.length} faculty members found</div>
      </div>

      <div className="faculty-list">
        {faculties.map((f) => (
          <div key={f.id} className="faculty-card left-accent mb-4">
            <div className="d-flex align-items-start w-100">
              <div className="me-3">
                {f.avatar_url ? (
                  <img src={f.avatar_url} alt="avatar" className="faculty-avatar-img" />
                ) : (
                  <div className="faculty-avatar">{(f.first_name||" ").charAt(0)}{(f.last_name||" ").charAt(0)}</div>
                )}
              </div>

              <div className="flex-grow-1">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h5 className="mb-0">{f.first_name} {f.last_name}</h5>
                    <div className="text-muted">• {f.email}</div>
                    <div className="mt-2">
                      {/* Order: Blue(Faculty ID) > Violet(Department) > Green(Teaching Course) > Gold(Position) */}
                 {f.faculty_number && <span className="badge badge-id">{f.faculty_number}</span>} {/* Blue: Faculty ID */}
                 {f.department && <span className="badge badge-dept">{f.department.name}</span>} {/* Violet: Department */}
                 {f.major && <span className="badge badge-major">{f.major.title || f.major.name}</span>} {/* Green: Teaching Course */}
                 {f.position && <span className="badge badge-position">{f.position}</span>} {/* Gold: Position */}
                    </div>
                  </div>

                  <div className="text-end">
                    {!showArchived ? (
                      <>
                        <button className="btn btn-edit btn-sm me-2" onClick={() => openEdit(f.id)}>✎ Edit</button>
                        <button className="btn btn-archive btn-sm" onClick={() => handleArchive(f.id)}>🗑 Archive</button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-sm btn-success me-2" onClick={() => handleRestore(f.id)}>Restore</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleForceDelete(f.id)}>Delete</button>
                      </>
                    )}
                  </div>
                </div>
              </div>
              </div>

            {/* Full-width details row under header (inside card for full width) */}
            <div className="mt-3 card p-3 details-row">
              <div className="row text-center">
                <div className="col-6 col-md-4 col-lg-2">
                  <small className="text-muted">GENDER</small>
                  <div className="fw-bold">{f.gender || '-'}</div>
                </div>
                <div className="col-6 col-md-4 col-lg-2">
                  <small className="text-muted">DATE OF BIRTH</small>
                  <div className="fw-bold">{f.date_of_birth || '-'}</div>
                </div>
                <div className="col-6 col-md-4 col-lg-2">
                  <small className="text-muted">PHONE NUMBER</small>
                  <div className="fw-bold">{f.phone || '-'}</div>
                </div>
                <div className="col-6 col-md-4 col-lg-2">
                  <small className="text-muted">HOME ADDRESS</small>
                  <div className="fw-bold">{f.home_address || '-'}</div>
                </div>
                <div className="col-6 col-md-4 col-lg-2">
                  <small className="text-muted">HIRED DATE</small>
                  <div className="fw-bold">{f.hired_date || '-'}</div>
                </div>
                <div className="col-6 col-md-4 col-lg-2">
                  <small className="text-muted">STATUS</small>
                  <div className="status-pill">{f.status || 'active'}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <nav className="mt-3">
        <ul className="pagination">
          {Array.from({ length: lastPage }, (_, i) => (
            <li key={i} className={`page-item ${page === i + 1 ? "active" : ""}`}>
              <button className="page-link" onClick={() => loadData(i + 1)}>{i + 1}</button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
    {showForm && (
      <FacultyForm facultyId={editId} onClose={handleCloseForm} />
    )}
    </>
  );
};

export default FacultyList;
