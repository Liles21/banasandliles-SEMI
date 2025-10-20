import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const FacultyForm = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // if editing
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    department_id: "",
    middle_name: "",
    home_address: "",
    position: "",
    education: "",
    birthday: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    // load departments for dropdown
    axios
      .get("/departments", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((res) => setDepartments(res.data))
      .catch(() => {});
    // if edit
    if (id) {
      axios
        .get(`/faculties/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        })
        .then((res) => setForm(res.data))
        .catch(() => {});
    }
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
      if (id) {
        await axios.put(`/faculties/${id}`, form, { headers });
      } else {
        await axios.post("/faculties", form, { headers });
      }
      navigate("/faculty");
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
          <h4>{id ? "Edit Faculty" : "Add New Faculty Member"}</h4>
          <button className="modal-close" aria-label="Close" onClick={() => navigate("/faculty")}>×</button>
        </div>

        <div className="faculty-modal-body">
          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit} className="faculty-form">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>First Name</label>
                <input name="first_name" value={form.first_name} onChange={handleChange} className="form-control" required />
              </div>
              <div className="col-md-6 mb-3">
                <label>Last Name</label>
                <input name="last_name" value={form.last_name} onChange={handleChange} className="form-control" required />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Middle Name</label>
                <input name="middle_name" value={form.middle_name} onChange={handleChange} className="form-control" />
              </div>
              <div className="col-md-6 mb-3">
                <label>Email</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} className="form-control" required />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Contact Number</label>
                <input name="phone" value={form.phone} onChange={handleChange} className="form-control" />
              </div>
              <div className="col-md-6 mb-3">
                <label>Home Address</label>
                <input name="home_address" value={form.home_address} onChange={handleChange} className="form-control" />
              </div>
            </div>

            <div className="mb-3">
              <label>Department</label>
              <select
                name="department_id"
                value={form.department_id || ""}
                onChange={handleChange}
                className="form-select"
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Position</label>
                <select name="position" value={form.position} onChange={handleChange} className="form-select">
                  <option value="">Select position</option>
                  {positions.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label>Education</label>
                <input name="education" value={form.education} onChange={handleChange} className="form-control" />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Birthday</label>
                <input type="date" name="birthday" value={form.birthday} onChange={handleChange} className="form-control" />
              </div>
            </div>

            <div className="faculty-modal-footer">
              <button className="btn btn-outline-secondary me-2" type="button" onClick={() => navigate("/faculty")}>Cancel</button>
              <button className="btn btn-primary" type="submit">{id ? "Update" : "Add Faculty"}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FacultyForm;
