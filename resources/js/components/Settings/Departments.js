import React, { useEffect, useState } from "react";
import axios from "axios";

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ id: null, code: "", name: "", description: "" });
  const [showArchived, setShowArchived] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);

  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

  const loadData = async () => {
    const path = showArchived ? "/departments/archived" : "/departments";
    const res = await axios.get(path, { headers });
    setDepartments(res.data || res.data.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadData();
  }, [showArchived]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Only send fields the backend surely supports (name, description)
    const payload = { name: form.name, description: form.description };
    if (form.id) await axios.put(`/departments/${form.id}`, payload, { headers });
    else await axios.post("/departments", payload, { headers });
    setForm({ id: null, code: "", name: "", description: "" });
    loadData();
  };

  const handleEdit = (d) => setForm({
    id: d.id ?? null,
    code: d.code || "",
    name: d.name || "",
    description: d.description || "",
  });

  const handleDelete = async (id) => {
    if (!window.confirm("Archive this department?")) return;
    await axios.post(`/departments/${id}/archive`, {}, { headers });
    loadData();
  };

  const handleRestore = async (id) => {
    if (!window.confirm("Restore this department?")) return;
    await axios.post(`/departments/${id}/restore`, {}, { headers });
    loadData();
  };

  // simple local-state modal behavior (no URL coupling)

  const handleForceDelete = async (id) => {
    if (!window.confirm("Permanently delete this department? This cannot be undone.")) return;
    await axios.delete(`/departments/${id}/force`, { headers });
    loadData();
  };

  return (
    <div className="departments-page">
      <div className="d-flex justify-content-between align-items-center courses-header">
        <div className="d-flex align-items-center gap-2">
          <span aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="5" width="6" height="6" rx="2" stroke="#7b4dff" strokeWidth="1.6"/>
              <rect x="15" y="5" width="6" height="6" rx="2" stroke="#7b4dff" strokeWidth="1.6"/>
              <rect x="9" y="13" width="6" height="6" rx="2" stroke="#7b4dff" strokeWidth="1.6"/>
            </svg>
          </span>
          <h4 className="mb-0">Department Management</h4>
          <div className="text-muted small">{departments.filter(d => !d.archived).length} active departments</div>
        </div>

        <div className="d-flex gap-2 align-items-center">
          <button className={`btn ${showArchived ? 'btn-secondary' : 'btn-outline-secondary'}`} onClick={() => setShowArchived(!showArchived)}>
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
          <button className="btn btn-primary add-dept-btn" onClick={() => { setForm({ id: null, code: '', name: '', description: '' }); setShowFormModal(true); }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" className="me-2"><path d="M12 5v14M5 12h14" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></svg>
            Add Department
          </button>
        </div>
      </div>

      {showFormModal && (
        <div
          className="course-form-modal"
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15,16,35,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050
          }}
        >
          <div className="course-form-card" style={{borderRadius:16, padding:24, background:'#fff', boxShadow:'0 20px 48px rgba(0,0,0,0.18)', width:'min(720px, 92vw)'}}>
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <div style={{fontWeight:700, fontSize:20}}>{form.id ? 'Edit Department' : 'Add Department'}</div>
                <div className="text-muted" style={{fontSize:14}}> {form.id ? 'Update' : 'Enter'} the information below.</div>
              </div>
              <button className="btn btn-light" onClick={() => setShowFormModal(false)} aria-label="Close">✕</button>
            </div>

            <form onSubmit={async (e) => { await handleSubmit(e); setShowFormModal(false); }}>
              <div className="mb-3">
                <label className="form-label fw-semibold d-flex align-items-center gap-2">
                  <span aria-hidden>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 7h14M5 12h14M5 17h14" stroke="#7b4dff" strokeWidth="1.6"/></svg>
                  </span>
                  # Department Code
                </label>
                <input
                  name="code"
                  className="form-control"
                  placeholder="e.g., CS, ENG"
                  value={form.code || ''}
                  onChange={(e)=>setForm({...form,code:e.target.value.toUpperCase()})}
                />
                <div className="form-text">Auto-generated from department name, but you can edit it</div>
              </div>

              <div className="mb-3">
                <label className="form-label" style={{fontWeight:600}}>Department Name</label>
                <input
                  name="name"
                  className="form-control"
                  placeholder="Enter department name"
                  value={form.name}
                  onChange={(e)=>{
                    const newName = e.target.value;
                    // If code is empty, suggest one from the name
                    const suggested = newName
                      .split(/\s+/)
                      .filter(Boolean)
                      .map(w=>w[0])
                      .join('')
                      .slice(0,3)
                      .toUpperCase();
                    setForm(prev=>({
                      ...prev,
                      name:newName,
                      code: prev.code ? prev.code : suggested
                    }));
                  }}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold d-flex align-items-center gap-2">
                  <span aria-hidden>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 4h9l3 3v13H6z" stroke="#7b4dff" strokeWidth="1.6"/></svg>
                  </span>
                  Overview
                </label>
                <textarea
                  name="description"
                  className="form-control"
                  placeholder="Enter department overview and description"
                  rows={3}
                  value={form.description}
                  onChange={(e)=>setForm({...form,description:e.target.value})}
                />
              </div>

              <div className="d-flex justify-content-end gap-2 mt-2">
                <button type="button" className="btn btn-light" onClick={() => setShowFormModal(false)}>Cancel</button>
                <button className="btn btn-dark" type="submit">{form.id ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="courses-list mt-3">
        {departments.map((d) => (
          <div
            key={d.id}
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
            <div
              className="card-body"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 18 }}
            >
              <div>
                <div className="h6 mb-1">{d.name}</div>
                <div className="small text-muted">Created: {new Date(d.created_at || d.created).toLocaleDateString()}</div>
                {d.description ? (
                  <div className="text-muted mt-1" style={{maxWidth: 560}}>{d.description}</div>
                ) : null}
              </div>

              <div className="actions" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                {!showArchived ? (
                  <>
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => {
                        handleEdit(d);
                        setShowFormModal(true);
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        className="me-1"
                        style={{ verticalAlign: 'middle' }}
                      >
                        <path
                          d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z"
                          fill="currentColor"
                        />
                      </svg>
                      Edit
                    </button>
                    <button className="btn btn-outline-danger" onClick={() => handleDelete(d.id)}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        className="me-1"
                        style={{ verticalAlign: 'middle' }}
                      >
                        <path
                          d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"
                          fill="currentColor"
                        />
                      </svg>
                      Archive
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-success" onClick={() => handleRestore(d.id)}>
                      Restore
                    </button>
                    <button className="btn btn-danger" onClick={() => handleForceDelete(d.id)}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Departments;
