import React, { useEffect, useState } from "react";
import axios from "axios";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [form, setForm] = useState({ id: null, code: "", title: "", department_id: "", description: "" });
  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
  const [showFormModal, setShowFormModal] = useState(false);

  const loadData = async () => {
    const [cRes, dRes] = await Promise.all([
      // request archived or active courses depending on toggle
      axios.get(showArchived ? "/courses/archived" : "/courses", { headers }),
      axios.get("/departments", { headers }),
    ]);
    setCourses(cRes.data);
    setDepartments(dRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // reload courses when toggling archived view
    loadData();
  }, [showArchived]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.id) await axios.put(`/courses/${form.id}`, form, { headers });
    else await axios.post("/courses", form, { headers });
  setForm({ id: null, code: "", title: "", department_id: "", description: "" });
    loadData();
  };

  const handleEdit = (c) => setForm({
    id: c.id ?? null,
    code: c.code || "",
    title: c.title || "",
    department_id: c.department_id || c.department?.id || "",
    description: c.description || "",
  });
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    await axios.delete(`/courses/${id}`, { headers });
    loadData();
  };

  const handleRestore = async (id) => {
    if (!window.confirm("Restore this course?")) return;
    await axios.post(`/courses/${id}/restore`, {}, { headers });
    loadData();
  };

  const handleForceDelete = async (id) => {
    if (!window.confirm("Permanently delete this course? This cannot be undone.")) return;
    await axios.delete(`/courses/${id}/force`, { headers });
    loadData();
  };

  // simple local-state modal behavior (no URL coupling)

  return (
    <div className="courses-page">
      <div className="d-flex justify-content-between align-items-center courses-header">
        <div className="d-flex align-items-center gap-2">
          <span aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H19v14H6.6c-.6 0-1.1.2-1.5.6V5.5Z" stroke="#7b4dff" strokeWidth="1.6"/>
              <path d="M6 17.5c.4-.4.9-.6 1.5-.6H19" stroke="#7b4dff" strokeWidth="1.6"/>
            </svg>
          </span>
          <h4 className="mb-0">Course Management</h4>
          <div className="text-muted small">{courses.filter(c => !c.archived).length} active courses</div>
        </div>

        <div className="d-flex gap-2 align-items-center">
          <button className={`btn ${showArchived ? 'btn-secondary' : 'btn-outline-secondary'}`} onClick={() => setShowArchived(!showArchived)}>
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
          <button className="btn btn-primary add-course-btn" onClick={() => { setForm({ id: null, code: '', title: '', department_id: '', description: '' }); setShowFormModal(true); }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" className="me-2"><path d="M12 5v14M5 12h14" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></svg>
            Add Course
          </button>
        </div>
      </div>

      {/* form modal */}
      {showFormModal && (
        <div
          className="course-form-modal"
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15,16,35,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050
          }}
        >
          <div
            className="course-form-card"
            style={{
              width: 'min(720px, 92vw)', background: '#fff', borderRadius: 16,
              boxShadow: '0 20px 48px rgba(0,0,0,0.18)', padding: 24, position: 'relative'
            }}
          >
            {/* Close button */}
            <button
              type="button"
              className="btn btn-light btn-close-x"
              aria-label="Close"
              onClick={() => setShowFormModal(false)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M6 6l12 12M18 6L6 18" stroke="#64748b" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>

            <h5 className="modal-title mb-1">{form.id ? 'Edit Course' : 'Add Course'}</h5>
            <div className="text-muted mb-3 small">{form.id ? 'Update the information below.' : 'Enter the information below.'}</div>

            <form onSubmit={async (e) => { await handleSubmit(e); setShowFormModal(false); }}>
              {/* Course Code */}
              <div className="mb-3">
                <label className="form-label fw-semibold d-flex align-items-center gap-2">
                  <span aria-hidden>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 7h14M5 12h14M5 17h14" stroke="#7b4dff" strokeWidth="1.6"/></svg>
                  </span>
                  # Course Code
                </label>
                <input
                  name="code"
                  className="form-control form-control-lg"
                  placeholder="e.g., CS101"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  required
                />
                <div className="form-text">Auto-generated from course name, but you can edit it</div>
              </div>

              {/* Course Name */}
              <div className="mb-3">
                <label className="form-label fw-semibold">Course Name</label>
                <input
                  name="title"
                  className="form-control form-control-lg"
                  placeholder="Enter course name"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              {/* Department */}
              <div className="mb-3">
                <label className="form-label fw-semibold">Department</label>
                <select
                  name="department_id"
                  className="form-select form-select-lg"
                  value={form.department_id || ""}
                  onChange={(e) => setForm({ ...form, department_id: e.target.value })}
                >
                  <option value="">Select department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              {/* Overview */}
              <div className="mb-1">
                <label className="form-label fw-semibold d-flex align-items-center gap-2">
                  <span aria-hidden>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 4h9l3 3v13H6z" stroke="#7b4dff" strokeWidth="1.6"/></svg>
                  </span>
                  Overview
                </label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="3"
                  placeholder="Enter course overview and description"
                  value={form.description || ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="d-flex justify-content-end gap-2 mt-3">
                <button type="button" className="btn btn-light" onClick={() => setShowFormModal(false)}>Cancel</button>
                <button className="btn btn-dark" type="submit">{form.id ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="courses-list mt-3">
        {courses.map((c) => (
          <div
            key={c.id}
            className="course-card"
            style={{
              background: '#fff',
              border: '1.5px solid #d6c4ff',
              borderRadius: 20,
              padding: '26px 28px',
              boxShadow: '0 10px 24px rgba(123,77,255,0.08), 0 1px 2px rgba(0,0,0,0.03)',
              marginBottom: 20,
            }}
          >
            <div className="card-body">
              <div className="card-top d-flex justify-content-between align-items-start">
                <div>
                  <div className="tags mb-2" style={{display:'flex', gap:8, flexWrap:'wrap'}}>
                    <span className="tag code" style={{padding:'6px 10px', borderRadius:999, background:'#eef0ff', color:'#4b5bdc', fontWeight:600, fontSize:12}}>{c.code}</span>
                    <span className="tag dept" style={{padding:'6px 10px', borderRadius:999, background:'#f5ecff', color:'#7b4dff', fontWeight:600, fontSize:12}}>{c.department?.name || 'General'}</span>
                  </div>
                  <h5 className="card-title" style={{marginBottom:8}}>{c.title}</h5>
                  <p className="card-desc text-muted" style={{marginBottom:10}}>{c.description || c.title}</p>
                  <div className="small text-muted">Created: {new Date(c.created_at || c.created).toLocaleDateString()}</div>
                </div>

                <div className="actions" style={{display:'flex', gap:12}}>
                  {!showArchived ? (
                    <>
                      <button className="btn btn-outline-primary" onClick={() => { handleEdit(c); setShowFormModal(true); }}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" className="me-1" style={{verticalAlign:'middle'}}>
                          <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z" fill="currentColor"/>
                        </svg>
                        Edit
                      </button>
                      <button className="btn btn-outline-danger" onClick={() => handleDelete(c.id)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" className="me-1" style={{verticalAlign:'middle'}}>
                          <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" fill="currentColor"/>
                        </svg>
                        Archive
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="btn btn-success" onClick={() => handleRestore(c.id)}>Restore</button>
                      <button className="btn btn-danger" onClick={() => handleForceDelete(c.id)}>Delete</button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Courses;
