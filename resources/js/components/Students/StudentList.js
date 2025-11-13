import React, { useEffect, useState } from "react";
import axios from "axios";
// import { Link } from "react-router-dom";
import StudentForm from "./StudentForm";
import { confirmDelete, successAlert, errorAlert } from "../utils/alerts";

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedMajor, setSelectedMajor] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const loadData = async (p = 1, q = "") => {
    setLoading(true);
    try {
      // build query params
      const params = new URLSearchParams();
      params.set('page', p);
      if (q) params.set('search', q);
  if (selectedMajor) params.set('major_id', selectedMajor);
      if (selectedDepartment) params.set('department_id', selectedDepartment);
  if (selectedYear) params.set('academic_year_id', selectedYear);

      const base = showArchived ? '/students/archived' : '/students';
      const res = await axios.get(base + '?' + params.toString());
      const data = res.data.data || res.data;
      setStudents(data || []);
      const meta = res.data.meta || {};
      setLastPage(meta.last_page || 1);
      setPage(p);
    } catch (err) {
      console.error(err);
      errorAlert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // fetch departments and years
    axios.get('/departments').then(r => setDepartments(r.data)).catch(()=>{});
    axios.get('/academic-years').then(r => setYears(r.data)).catch(()=>{});
    // initial courses list (all)
    axios.get('/courses').then(r => setCourses(r.data)).catch(()=>{});
  }, []);

  // reload when archived toggle changes
  useEffect(() => {
    loadData(1, query);
  }, [showArchived]);

  useEffect(() => {
    // reload when filters change
    loadData(1, query);
    // update courses dropdown to show only courses in selected department
    const params = new URLSearchParams();
    if (selectedDepartment) params.set('department_id', selectedDepartment);
    axios.get('/courses' + (params.toString() ? ('?' + params.toString()) : ''))
      .then(r => setCourses(r.data))
      .catch(()=>{});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMajor, selectedDepartment, selectedYear]);

  const handleDelete = async (id) => {
    // Archive action (soft delete)
    const ok = await confirmDelete("Archive student", "This will archive (soft-delete) the student record. You can restore it later.");
    if (!ok) return;
    setLoading(true);
    try {
      await axios.post(`/students/${id}/archive`);
      successAlert("Student archived");
      // reload current page
      loadData(page, query);
    } catch (err) {
      console.error(err);
      errorAlert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (id) => {
    setLoading(true);
    try {
      await axios.post(`/students/${id}/restore`);
      successAlert('Student restored');
      loadData(page, query);
    } catch (err) {
      console.error(err);
      errorAlert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForceDelete = async (id) => {
    const ok = await confirmDelete("Permanently delete student", "This will permanently remove the student record and cannot be undone.");
    if (!ok) return;
    setLoading(true);
    try {
      await axios.delete(`/students/${id}/force`);
      successAlert('Student permanently deleted');
      loadData(page, query);
    } catch (err) {
      console.error(err);
      errorAlert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadData(1, query);
  };

  const changePage = (p) => {
    if (p < 1 || p > lastPage) return;
    loadData(p, query);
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
      // refresh current page
      loadData(page, query);
    }
  };

  return (
    <>
  <div>
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h2 className="mb-0 d-flex align-items-center"><span className="me-2" aria-hidden>🎓</span>Student Management</h2>
          <div className="text-muted">Manage student records and information</div>
        </div>
        <div className="d-flex align-items-center gap-2">
          <button
            className={`btn ${showArchived ? 'btn-secondary' : 'btn-outline-secondary'} me-2`}
            onClick={() => setShowArchived(!showArchived)}
          >
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
          {!showArchived && (
            <button className="btn btn-add-student" onClick={openAdd}>+ Add Student</button>
          )}
        </div>
      </div>

      <div className="card p-3 mb-4 search-panel">
        <div className="d-flex align-items-center">
          <div className="flex-grow-1 search-input-wrapper">
            <span className="search-icon" aria-hidden></span>
            <input
              className="form-control search-input"
              placeholder="Search by name or email..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); loadData(1, query); } }}
            />
          </div>
          <div className="ms-3 d-flex align-items-center">
            <div className="filter-select me-2">
              <span className="fs-icon" aria-hidden></span>
              <select className="form-select" value={selectedMajor} onChange={e => setSelectedMajor(e.target.value)}>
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
            <div className="filter-select ms-2">
              <span className="fs-icon" aria-hidden></span>
              <select className="form-select" value={selectedYear} onChange={e => setSelectedYear(e.target.value)}>
                <option value="">All School Years</option>
                {years.map(y => (<option key={y.id} value={y.id}>{y.name}</option>))}
              </select>
              <span className="fs-caret" aria-hidden></span>
            </div>
          </div>
        </div>
        <div className="mt-2 text-primary small">{students.length} students found</div>
      </div>

      <div className="student-list">
        {loading ? (
          <div className="text-center py-4">Loading...</div>
        ) : students.length === 0 ? (
          <div className="text-center py-4">No students found.</div>
        ) : (
          students.map((s) => (
            <div key={s.id} className="student-card left-accent mb-4">
              {/* Removed duplicate top badge row to avoid repeated chips */}

              <div className="flex-grow-1">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h5 className="mb-0">{s.first_name} {s.last_name}</h5>
                    <div className="text-muted">• {s.email}</div>
                    <div className="mt-2">
                      {/* Blue: Student ID */}
                      {s.student_number && <span className="badge badge-major">{s.student_number}</span>}
                      {/* Violet: Department */}
                      {s.department && <span className="badge badge-year">{s.department.name}</span>}
                      {/* Green: Enrolled Course */}
                      {s.major && <span className="badge badge-gender">{s.major.title || s.major.name}</span>}
                      {/* Gold: School Year */}
                      {s.academic_year && <span className="badge badge-dept">{s.academic_year.name}</span>}
                    </div>
                  </div>

                  <div className="text-end">
                    {!showArchived ? (
                      <>
                        <button className="btn btn-edit btn-sm me-2" onClick={() => openEdit(s.id)}>✎ Edit</button>
                        <button className="btn btn-archive btn-sm" onClick={() => handleDelete(s.id)}>🗑 Archive</button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-sm btn-success me-2" onClick={() => handleRestore(s.id)}>Restore</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleForceDelete(s.id)}>Delete</button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Full-width details row under header (inside card for full width) */}
              <div className="mt-3 card p-3 details-row">
                <div className="row text-center">
                  <div className="col-6 col-md-4 col-lg-2">
                    <small className="text-muted">GENDER</small>
                    <div className="fw-bold">{s.gender || '-'}</div>
                  </div>
                  <div className="col-6 col-md-4 col-lg-2">
                    <small className="text-muted">DATE OF BIRTH</small>
                    <div className="fw-bold">{s.birthdate || s.date_of_birth || '-'}</div>
                  </div>
                  <div className="col-6 col-md-4 col-lg-2">
                    <small className="text-muted">PHONE NUMBER</small>
                    <div className="fw-bold">{s.phone || '-'}</div>
                  </div>
                  <div className="col-6 col-md-4 col-lg-2">
                    <small className="text-muted">HOME ADDRESS</small>
                    <div className="fw-bold">{s.home_address || '-'}</div>
                  </div>
                  <div className="col-6 col-md-4 col-lg-2">
                    <small className="text-muted">ENROLLED DATE</small>
                    <div className="fw-bold">{s.enrolled_date || '-'}</div>
                  </div>
                  <div className="col-6 col-md-4 col-lg-2">
                    <small className="text-muted">STATUS</small>
                    <div className="status-pill">{s.status || 'active'}</div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <nav className="mt-3" aria-label="Page navigation">
        <ul className="pagination">
          <li className={`page-item ${page <= 1 ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => changePage(page - 1)} disabled={page <= 1 || loading}>Previous</button>
          </li>
          {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
            <li key={p} className={`page-item ${p === page ? "active" : ""}`}>
              <button className="page-link" onClick={() => changePage(p)} disabled={loading}>{p}</button>
            </li>
          ))}
          <li className={`page-item ${page >= lastPage ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => changePage(page + 1)} disabled={page >= lastPage || loading}>Next</button>
          </li>
        </ul>
      </nav>
    </div>
    {showForm && (
      <StudentForm studentId={editId} onClose={handleCloseForm} />
    )}
    </>
  );
};

export default StudentList;
