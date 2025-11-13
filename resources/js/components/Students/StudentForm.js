import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const StudentForm = ({ studentId, onClose }) => {
  const { id: routeId } = useParams();
  const navigate = useNavigate();
  const effectiveId = studentId ?? routeId;
  const close = (didChange = false) => {
    if (onClose) return onClose(didChange);
    navigate('/students');
  };
  const [form, setForm] = useState({
    // identification
    student_number: "",
    // personal
    first_name: "",
    middle_name: "",
    last_name: "",
    gender: "",
    birthdate: "",
    // contact
    email: "",
    phone: "",
    home_address: "",
    // enrollment
    department_id: "",
    major_id: "",
    academic_year_id: "",
    enrolled_date: "",
    status: "active",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [years, setYears] = useState([]);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
    axios.get("/departments", { headers }).then((r) => setDepartments(r.data)).catch(()=>{});
  const dpt = (form.department_id || "");
  const qs = dpt ? `?department_id=${dpt}` : "";
  axios.get(`/courses${qs}`, { headers }).then((r) => setCourses(r.data)).catch(()=>{});
    axios.get("/academic-years", { headers }).then((r) => setYears(r.data)).catch(()=>{});

    if (effectiveId) {
      axios.get(`/students/${effectiveId}`, { headers }).then((r) => {
        const data = r.data || {};
        setForm((prev) => ({
          ...prev,
          ...data,
          // normalize potential API naming
          birthdate: data.birthdate || data.date_of_birth || "",
        }));
      }).catch(()=>{});
    }
  }, [effectiveId]);

  // Refetch courses when department changes to show only courses in that department
  useEffect(() => {
    const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
    const dpt = (form.department_id || "");
    const qs = dpt ? `?department_id=${dpt}` : "";
    axios.get(`/courses${qs}`, { headers }).then((r) => setCourses(r.data)).catch(()=>{});
  }, [form.department_id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
      const payload = { ...form, date_of_birth: form.birthdate };
      if (effectiveId) {
        await axios.put(`/students/${effectiveId}`, payload, { headers });
      } else {
        await axios.post('/students', payload, { headers });
      }
      close(true);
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
          <h4>{effectiveId ? 'Edit Student' : 'Add New Student'}</h4>
          <button className="modal-close" aria-label="Close" onClick={() => close(false)}>×</button>
        </div>

        <div className="student-modal-body">
          <form onSubmit={handleSubmit} className="student-form">
            {/* first name, gender */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>First Name</label>
                <input name="first_name" value={form.first_name} onChange={handleChange} className="form-control" placeholder="First name" required />
                {errors.first_name && <div className="invalid-feedback d-block">{errors.first_name[0]}</div>}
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
                <input type="date" name="birthdate" value={form.birthdate} onChange={handleChange} className="form-control" />
              </div>
            </div>

            {/* last name, phone */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Last Name</label>
                <input name="last_name" value={form.last_name} onChange={handleChange} className="form-control" placeholder="Last name" required />
                {errors.last_name && <div className="invalid-feedback d-block">{errors.last_name[0]}</div>}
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
                <input type="email" name="email" value={form.email} onChange={handleChange} className="form-control" placeholder="name@example.com" />
              </div>
            </div>

            {/* student id, department */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Student ID</label>
                <input name="student_number" value={form.student_number} onChange={handleChange} className="form-control" placeholder="e.g., 2025-00123" required />
                {errors.student_number && <div className="invalid-feedback d-block">{errors.student_number[0]}</div>}
              </div>
              <div className="col-md-6 mb-3">
                <label>Department</label>
                <select name="department_id" value={form.department_id} onChange={handleChange} className="form-select">
                  <option value="">Select department</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            </div>

            {/* course, school year */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Enrolled Course</label>
                <select name="major_id" value={form.major_id} onChange={handleChange} className="form-select">
                  <option value="">Select course</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.title || c.name}</option>)}
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label>School Year</label>
                <select name="academic_year_id" value={form.academic_year_id} onChange={handleChange} className="form-select">
                  <option value="">Select school year</option>
                  {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
                </select>
              </div>
            </div>

            {/* enrolled date, status */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Enrolled Date</label>
                <input type="date" name="enrolled_date" value={form.enrolled_date || ""} onChange={handleChange} className="form-control" />
              </div>
              <div className="col-md-6 mb-3">
                <label>Status</label>
                <select name="status" value={form.status} onChange={handleChange} className="form-select">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="student-modal-footer">
              <button className="btn btn-outline-secondary me-2" type="button" onClick={() => close(false)}>Cancel</button>
              <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Saving...' : (effectiveId ? 'Update' : 'Add Student')}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StudentForm;
