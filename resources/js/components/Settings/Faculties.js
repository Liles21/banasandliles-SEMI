import React, { useEffect, useState } from "react";
import axios from "axios";

const Faculties = () => {
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [form, setForm] = useState({ id: null, first_name: "", last_name: "", email: "", phone: "", department_id: "" });
  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

  const loadData = async () => {
    const path = showArchived ? "/faculties/archived" : "/faculties";
    const [fRes, dRes] = await Promise.all([
      axios.get(path, { headers }),
      axios.get("/departments", { headers }),
    ]);
    setFaculties(fRes.data.data || fRes.data);
    setDepartments(dRes.data.data || dRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadData();
  }, [showArchived]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.id) await axios.put(`/faculties/${form.id}`, form, { headers });
    else await axios.post(`/faculties`, form, { headers });
    setForm({ id: null, first_name: "", last_name: "", email: "", phone: "", department_id: "" });
    loadData();
  };

  const handleEdit = (f) => setForm(f);
  const handleDelete = async (id) => {
    if (!window.confirm("Archive this faculty?")) return;
    await axios.post(`/faculties/${id}/archive`, {}, { headers });
    loadData();
  };

  const handleRestore = async (id) => {
    if (!window.confirm("Restore this faculty?")) return;
    await axios.post(`/faculties/${id}/restore`, {}, { headers });
    loadData();
  };

  const handleForceDelete = async (id) => {
    if (!window.confirm("Permanently delete this faculty? This cannot be undone.")) return;
    await axios.delete(`/faculties/${id}/force`, { headers });
    loadData();
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center">
        <h4>Faculties</h4>
        <div>
          <button className={`btn ${showArchived ? 'btn-secondary' : 'btn-outline-secondary'} me-2`} onClick={() => setShowArchived(!showArchived)}>
            {showArchived ? 'Show Active' : 'Show Archived'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mb-3">
        <div className="row g-2">
          <div className="col-md-2">
            <input name="first_name" className="form-control" placeholder="First name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
          </div>
          <div className="col-md-2">
            <input name="last_name" className="form-control" placeholder="Last name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
          </div>
          <div className="col-md-3">
            <input name="email" type="email" className="form-control" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="col-md-2">
            <input name="phone" className="form-control" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="col-md-2">
            <select name="department_id" className="form-select" value={form.department_id || ""} onChange={(e) => setForm({ ...form, department_id: e.target.value })}>
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-1 d-flex gap-2">
            <button className="btn btn-success" type="submit">{form.id ? 'Update' : 'Add'}</button>
          </div>
        </div>
      </form>

      <table className="table table-striped">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Department</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {faculties.map((f) => (
            <tr key={f.id}>
              <td>{f.id}</td>
              <td>{f.first_name} {f.last_name}</td>
              <td>{f.email}</td>
              <td>{f.phone}</td>
              <td>{f.department?.name}</td>
              <td>
                {!showArchived ? (
                  <>
                    <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(f)}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(f.id)}>Archive</button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-sm btn-success me-2" onClick={() => handleRestore(f.id)}>Restore</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleForceDelete(f.id)}>Delete Permanently</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Faculties;
