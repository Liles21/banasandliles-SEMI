import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const FacultyForm = ({ facultyId = null, onClose }) => {
  const navigate = useNavigate();
  const { id: routeId } = useParams(); // if editing via route
  const effectiveId = facultyId ?? routeId ?? null;
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    // personal
    first_name: "",
    middle_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    // contact
    phone: "",
    home_address: "",
    email: "",
    // org
    faculty_number: "",
    department_id: "",
    major_id: "",
    position: "",
    // employment
    hired_date: "",
    status: "active",
  });
  const [error, setError] = useState("");

  useEffect(() => {
  // load departments and courses for dropdowns
    axios
      .get("/departments", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((res) => setDepartments(res.data))
      .catch(() => {});
    const token = localStorage.getItem("token");
    const dpt = (form.department_id || "");
    const qs = dpt ? `?department_id=${dpt}` : "";
    axios
      .get(`/courses${qs}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setCourses(res.data))
      .catch(() => {});
    // if edit
    if (effectiveId) {
      axios
        .get(`/faculties/${effectiveId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        })
        .then((res) => {
          const data = res.data || {};
          setForm((prev) => ({
            ...prev,
            ...data,
            // normalize potential API naming differences
            date_of_birth: data.date_of_birth || data.birthdate || "",
          }));
        })
        .catch(() => {});
    }
  }, [effectiveId]);

  // Refetch courses when department changes to show only courses for that department
  useEffect(() => {
    const token = localStorage.getItem("token");
    const dpt = (form.department_id || "");
    const qs = dpt ? `?department_id=${dpt}` : "";
    axios
      .get(`/courses${qs}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setCourses(res.data))
      .catch(() => {});
  }, [form.department_id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
      const payload = { ...form, date_of_birth: form.date_of_birth || form.birthdate };
      if (effectiveId) {
        await axios.put(`/faculties/${effectiveId}`, payload, { headers });
      } else {
        await axios.post("/faculties", payload, { headers });
      }
      if (onClose) onClose(true); else navigate("/faculty");
    } catch (err) {
      setError("Please check input fields or email already exists.");
    }
  };

  // simple positions list if none provided from API
  const positions = [
    "Professor",
    "Associate Professor",
    "Assistant Professor",
    "Lecturer",
    "Researcher",
  ];

  return (
    <div className="faculty-modal-overlay">
      <div className="faculty-modal" role="dialog" aria-modal="true">
        <div className="faculty-modal-header">
          <h4>{effectiveId ? "Edit Faculty Member" : "Add New Faculty"}</h4>
          <button className="modal-close" aria-label="Close" onClick={() => { if (onClose) onClose(false); else navigate("/faculty"); }}>×</button>
        </div>

        <div className="faculty-modal-body">
          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit} className="faculty-form">
            {/* first name, gender */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>First Name</label>
                <input name="first_name" value={form.first_name} onChange={handleChange} className="form-control" placeholder="First name" required />
              </div>
              <div className="col-md-6 mb-3">
                <label>Gender</label>
                <select name="gender" value={form.gender} onChange={handleChange} className="form-select">
                  <option value="">Select gender</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            {/* middle name, birthdate */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Middle Name</label>
                <input name="middle_name" value={form.middle_name} onChange={handleChange} className="form-control" placeholder="Middle name (optional)" />
              </div>
              <div className="col-md-6 mb-3">
                <label>Birthdate</label>
                <input type="date" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} className="form-control" />
              </div>
            </div>

            {/* last name, phone */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Last Name</label>
                <input name="last_name" value={form.last_name} onChange={handleChange} className="form-control" placeholder="Last name" required />
              </div>
              <div className="col-md-6 mb-3">
                <label>Phone Number</label>
                <input name="phone" value={form.phone} onChange={handleChange} className="form-control" placeholder="e.g., +1 555 0100" />
              </div>
            </div>

            {/* home address, email */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Home Address</label>
                <input name="home_address" value={form.home_address} onChange={handleChange} className="form-control" placeholder="Street, City, State" />
              </div>
              <div className="col-md-6 mb-3">
                <label>Email Address</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} className="form-control" placeholder="name@example.com" required />
              </div>
            </div>

            {/* faculty id, department */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Faculty ID</label>
                <input name="faculty_number" value={form.faculty_number} onChange={handleChange} className="form-control" placeholder="e.g., FAC-2025-00123" />
              </div>
              <div className="col-md-6 mb-3">
                <label>Department</label>
                <select name="department_id" value={form.department_id || ""} onChange={handleChange} className="form-select">
                  <option value="">Select department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* teaching course, position */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Teaching Course</label>
                <select name="major_id" value={form.major_id || ""} onChange={handleChange} className="form-select">
                  <option value="">Select course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title || c.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label>Position</label>
                <select name="position" value={form.position} onChange={handleChange} className="form-select">
                  <option value="">Select position</option>
                  {positions.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* hired date, status working */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Hired Date</label>
                <input type="date" name="hired_date" value={form.hired_date || ""} onChange={handleChange} className="form-control" />
              </div>
              <div className="col-md-6 mb-3">
                <label>Status Working</label>
                <select name="status" value={form.status} onChange={handleChange} className="form-select">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="faculty-modal-footer">
              <button className="btn btn-outline-secondary me-2" type="button" onClick={() => { if (onClose) onClose(false); else navigate("/faculty"); }}>Cancel</button>
              <button className="btn btn-primary" type="submit">{effectiveId ? "Update" : "Add Faculty"}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FacultyForm;
