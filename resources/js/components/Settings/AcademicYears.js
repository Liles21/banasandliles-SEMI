import React, { useEffect, useState } from "react";
import axios from "axios";

const AcademicYears = () => {
  const [years, setYears] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [form, setForm] = useState({ id: null, name: "", start_date: "", end_date: "", status: "", is_active: false });
  const [showFormModal, setShowFormModal] = useState(false);
  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

  const loadData = async () => {
    const res = await axios.get(showArchived ? "/academic-years/archived" : "/academic-years", { headers });
    setYears(res.data);
  };

  useEffect(() => {
    // reload when archived toggle changes
    loadData();
  }, [showArchived]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Map visual status to backend flag; keep dates local (backend table doesn't require them)
    const isActive = (form.status || "").toLowerCase() === 'active' ? true : form.is_active;
    const payload = { name: form.name, is_active: isActive };
    if (form.id) await axios.put(`/academic-years/${form.id}`, payload, { headers });
    else await axios.post("/academic-years", payload, { headers });
    setForm({ id: null, name: "", start_date: "", end_date: "", status: "", is_active: false });
    loadData();
  };

  const handleEdit = (y) => setForm({
    id: y.id ?? null,
    name: y.name || "",
    start_date: y.start_date || y.starts_at || "",
    end_date: y.end_date || y.ends_at || "",
    status: y.is_active ? 'Active' : (y.start_date && new Date(y.start_date) > new Date() ? 'Upcoming' : 'Completed'),
    is_active: !!y.is_active,
  });
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this academic year?")) return;
    await axios.delete(`/academic-years/${id}`, { headers });
    loadData();
  };

  const handleRestore = async (id) => {
    if (!window.confirm("Restore this academic year?")) return;
    await axios.post(`/academic-years/${id}/restore`, {}, { headers });
    loadData();
  };

  const handleForceDelete = async (id) => {
    if (!window.confirm("Permanently delete this academic year? This cannot be undone.")) return;
    await axios.delete(`/academic-years/${id}/force`, { headers });
    loadData();
  };

  // simple local-state modal behavior (no URL coupling)

  return (
    <div className="academic-years-page">
      <div className="d-flex justify-content-between align-items-center years-header">
        <div>
          <h4>Academic Year Management</h4>
          <div className="text-muted small">{years.filter(y => !y.archived).length} active academic years</div>
        </div>

        <div className="d-flex gap-2 align-items-center">
          <button className={`btn ${showArchived ? 'btn-secondary' : 'btn-outline-secondary'}`} onClick={() => { setShowArchived(!showArchived); }}>
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
          <button className="btn btn-success add-year-btn" onClick={() => { setForm({ id: null, name: '', start_date: '', end_date: '', status: '', is_active: false }); setShowFormModal(true); }}>
            + Add Academic Year
          </button>
        </div>
      </div>

      {/* modal form */}
      {showFormModal && (
        <div
          className="year-form-modal"
          style={{ position:'fixed', inset:0, background:'rgba(15,16,35,0.45)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1050 }}
        >
          <div className="year-form-card" style={{ background:'#fff', borderRadius:16, boxShadow:'0 20px 48px rgba(0,0,0,0.18)', width:'min(720px, 92vw)', padding:24, position:'relative' }}>
            {/* Close */}
            <button type="button" className="btn btn-light" aria-label="Close" onClick={() => setShowFormModal(false)} style={{ position:'absolute', top:12, right:12 }}>
              <span style={{fontSize:18,lineHeight:1}}>&times;</span>
            </button>

            <h5 className="mb-1">{form.id ? 'Edit Academic Year' : 'Add Academic Year'}</h5>
            <div className="text-muted mb-3" style={{fontSize:14}}>{form.id ? 'Update the information below.' : 'Enter the information below.'}</div>

            <form onSubmit={async (e) => { await handleSubmit(e); setShowFormModal(false); }}>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label fw-semibold" htmlFor="ay-name">Academic Year Name</label>
                  <input id="ay-name" name="name" className="form-control" placeholder="e.g., 2024-2025" value={form.name} onChange={(e)=>setForm({...form, name:e.target.value})} required />
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold" htmlFor="ay-start">Start Date</label>
                  <input id="ay-start" name="start_date" type="date" className="form-control" placeholder="mm/dd/yyyy" value={form.start_date} onChange={(e)=>setForm({...form, start_date:e.target.value})} />
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold" htmlFor="ay-end">End Date</label>
                  <input id="ay-end" name="end_date" type="date" className="form-control" placeholder="mm/dd/yyyy" value={form.end_date} onChange={(e)=>setForm({...form, end_date:e.target.value})} />
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold" htmlFor="ay-status">Status</label>
                  <select id="ay-status" name="status" className="form-select" value={form.status} onChange={(e)=>setForm({...form, status:e.target.value})}>
                    <option value="">Select status</option>
                    <option>Active</option>
                    <option>Completed</option>
                    <option>Upcoming</option>
                  </select>
                </div>

                <div className="col-12 d-flex justify-content-end gap-2 mt-2">
                  <button type="button" className="btn btn-light" onClick={() => setShowFormModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-dark">{form.id ? 'Update' : 'Add'}</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="years-list mt-3">
        {years.map((y) => {
          const start = y.start_date || y.starts_at;
          const end = y.end_date || y.ends_at;
          let statusLabel = y.is_active ? 'active' : 'completed';
          if (!y.is_active && start && new Date(start) > new Date()) statusLabel = 'upcoming';
          return (
              <div key={y.id} className="year-card bg-white border rounded-3 shadow-sm p-2 mb-3 position-relative">
                <div className="left-accent" />
                <div className="card-body d-flex justify-content-between align-items-start">
                  <div>
                    <h5 className="year-title">{y.name}</h5>

                    <div className="date-row">
                      <span className="icon" aria-hidden>
                        {/* calendar SVG */}
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M7 11H9V13H7z" fill="currentColor" opacity="0.0" />
                          <path d="M19 4H18V2H16V4H8V2H6V4H5C3.9 4 3 4.9 3 6V20C3 21.1 3.9 22 5 22H19C20.1 22 21 21.1 21 20V6C21 4.9 20.1 4 19 4ZM19 20H5V9H19V20Z" fill="currentColor" />
                        </svg>
                      </span>
                      <span className="small text-muted">{start && end ? `${new Date(start).toLocaleDateString()} - ${new Date(end).toLocaleDateString()}` : ''}</span>
                    </div>

                    <div className={`status-badge ${statusLabel}`}>{statusLabel}</div>
                  </div>

                  <div className="actions">
                    {!showArchived ? (
                      <>
                        <button className="btn btn-outline-success me-2" onClick={() => { handleEdit(y); setShowFormModal(true); }}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" className="me-1" style={{verticalAlign:'middle'}}>
                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z" fill="currentColor"/>
                          </svg>
                          <span style={{verticalAlign:'middle'}}>Edit</span>
                        </button>
                        <button className="btn btn-outline-danger" onClick={() => handleDelete(y.id)}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" className="me-1" style={{verticalAlign:'middle'}}>
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" fill="currentColor"/>
                          </svg>
                          <span style={{verticalAlign:'middle'}}>Archive</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-success me-2" onClick={() => handleRestore(y.id)}>Restore</button>
                        <button className="btn btn-danger" onClick={() => handleForceDelete(y.id)}>Delete</button>
                      </>
                    )}
                  </div>
                </div>
              </div>
          );
        })}
      </div>
    </div>
  );
};

export default AcademicYears;
