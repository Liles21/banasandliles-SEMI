import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const StudentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    student_number: "",
    first_name: "",
    middle_name: "",
    last_name: "",
    email: "",
    phone: "",
    home_address: "",
    major_id: "",
    academic_year_id: "",
    guardian: "",
    birthdate: "",
    gpa: "0",
    department_id: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [majors, setMajors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [years, setYears] = useState([]);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
    axios.get("/departments", { headers }).then((r) => setDepartments(r.data)).catch(()=>{});
    axios.get("/majors", { headers }).then((r) => setMajors(r.data)).catch(()=>{});
    axios.get("/academic-years", { headers }).then((r) => setYears(r.data)).catch(()=>{});

    if (id) {
      axios.get(`/students/${id}`, { headers }).then((r) => setForm(r.data)).catch(()=>{});
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
      if (id) {
        await axios.put(`/students/${id}`, form, { headers });
      } else {
        await axios.post('/students', form, { headers });
      }
      navigate('/students');
    } catch (err) {
      if (err.response && err.response.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        console.error(err);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="student-modal-overlay">
      <div className="student-modal" role="dialog" aria-modal="true">
        <div className="student-modal-header">
          <h4>{id ? 'Edit Student' : 'Add New Student'}</h4>
          <button className="modal-close" aria-label="Close" onClick={() => navigate('/students')}>×</button>
        </div>

        <div className="student-modal-body">
          <form onSubmit={handleSubmit} className="student-form">
            <div className="mb-3">
              <label>Student Number</label>
              <input name="student_number" value={form.student_number} onChange={handleChange} className="form-control" required />
              {errors.student_number && <div className="invalid-feedback d-block">{errors.student_number[0]}</div>}
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>First Name</label>
                <input name="first_name" value={form.first_name} onChange={handleChange} className="form-control" required />
                {errors.first_name && <div className="invalid-feedback d-block">{errors.first_name[0]}</div>}
              </div>
              <div className="col-md-6 mb-3">
                <label>Last Name</label>
                <input name="last_name" value={form.last_name} onChange={handleChange} className="form-control" required />
                {errors.last_name && <div className="invalid-feedback d-block">{errors.last_name[0]}</div>}
              </div>
            </div>

            <div className="mb-3">
              <label>Middle Name</label>
              <input name="middle_name" value={form.middle_name} onChange={handleChange} className="form-control" />
            </div>

            <div className="mb-3">
              <label>Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="form-control" />
            </div>

            <div className="mb-3">
              <label>Contact Number</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="form-control" />
            </div>

            <div className="mb-3">
              <label>Home Address</label>
              <input name="home_address" value={form.home_address} onChange={handleChange} className="form-control" />
            </div>

            <div className="mb-3">
              <label>Major</label>
              <select name="major_id" value={form.major_id} onChange={handleChange} className="form-select">
                <option value="">Select major</option>
                {majors.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>

            <div className="mb-3">
              <label>Year Level</label>
              <select name="academic_year_id" value={form.academic_year_id} onChange={handleChange} className="form-select">
                <option value="">Select year level</option>
                {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
              </select>
            </div>

            <div className="mb-3">
              <label>Guardian</label>
              <input name="guardian" value={form.guardian} onChange={handleChange} className="form-control" placeholder="Enter guardian name and relationship" />
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Birthdate</label>
                <input type="date" name="birthdate" value={form.birthdate} onChange={handleChange} className="form-control" />
              </div>
              <div className="col-md-6 mb-3">
                <label>GPA</label>
                <input type="number" step="0.01" min="0" max="5" name="gpa" value={form.gpa} onChange={handleChange} className="form-control" />
              </div>
            </div>

            <div className="student-modal-footer">
              <button className="btn btn-outline-secondary me-2" type="button" onClick={() => navigate('/students')}>Cancel</button>
              <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Saving...' : (id ? 'Update' : 'Add Student')}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StudentForm;
