import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Bar } from "react-chartjs-2";
import * as XLSX from "xlsx";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Reports = () => {
  const [studentData, setStudentData] = useState([]);
  const [facultyData, setFacultyData] = useState([]);
  const [reportType, setReportType] = useState("faculty"); // 'students' | 'faculty'
  const [departmentFilter, setDepartmentFilter] = useState("All");

  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [students, faculty] = await Promise.all([
          axios.get("/reports/students", { headers }),
          axios.get("/reports/faculty", { headers }),
        ]);
        setStudentData(students.data);
        setFacultyData(faculty.data);
      } catch (e) {
        console.error("Error fetching reports", e);
      }
    };
    fetchReports();
  }, []);

  // Build department list from both datasets
  const departmentOptions = Array.from(new Set([
    ...facultyData.map(f => f.department).filter(Boolean),
    ...studentData.map(s => s.department).filter(Boolean)
  ])).sort();

  const handleExportExcel = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    if (reportType === 'students') {
      const rows = studentData
        .filter(s => departmentFilter === 'All' ? true : s.department === departmentFilter)
        .map(s => ({
          'Student ID': s.student_number || s.id,
          'Name': s.name,
          'Gender': s.gender || '',
          'Birthdate': s.birthdate || '',
          'Phone': s.phone || '',
          'Email': s.email,
          'Home Address': s.home_address || '',
          'Department': s.department || '',
          'Course': s.course || '',
          'Enrolled Date': s.enrolled_date || '',
          'Status': s.status || 'active',
        }));
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Students');
      XLSX.writeFile(wb, `students_report_${dateStamp}.xlsx`);
    } else {
      const rows = facultyData
        .filter(f => departmentFilter === 'All' ? true : f.department === departmentFilter)
        .map(f => ({
          'Faculty ID': f.faculty_number || f.id,
          'Name': f.name,
          'Gender': f.gender || '',
          'Birthdate': f.birthdate || '',
          'Phone': f.phone || '',
          'Email': f.email,
          'Home Address': f.home_address || '',
          'Department': f.department || '',
          'Teaching Course': f.course || '',
          'Hired Date': f.hired_date || '',
          'Status': f.status || 'active',
        }));
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Faculty');
      XLSX.writeFile(wb, `faculty_report_${dateStamp}.xlsx`);
    }
  };

  return (
    <div className="reports-page">
      <h2 className="mb-4">Reports</h2>

      <div className="container-card config-card">
        <div className="card-accent" />
        <div className="config-header">
          <div className="config-icon">📄</div>
          <div className="config-title">Report Configuration</div>
        </div>

        <div className="filters-row">
          <div className="filters-left">
            <div className="label-small">Report Type</div>
            <div className="report-toggle" role="tablist" aria-label="Report Type">
              <button
                onClick={() => setReportType("students")}
                className={`toggle-btn ${reportType === 'students' ? 'active' : ''}`}
              >
                <span className="icon">🎓</span>
                <span className="text">Students</span>
              </button>
              <button
                onClick={() => setReportType("faculty")}
                className={`toggle-btn ${reportType === 'faculty' ? 'active outline' : ''}`}
              >
                <span className="icon">👥</span>
                <span className="text">Faculty</span>
              </button>
            </div>

            <div className="filter-group">
              <div className="label-small">Filter by Department</div>
              <select
                className="filter-select"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              >
                <option>All</option>
                {departmentOptions.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <button className="generate-btn" onClick={handleExportExcel}>
              <span className="dl">⬇</span>
              <span>Download Excel</span>
            </button>
          </div>
        </div>
      </div>

      <div className="container-card report-preview">
        <div className="preview-card">
          <div className="preview-header">
            <div className="preview-left">
              <div className="preview-icon">📑</div>
              <div>
                <strong>Report Preview</strong>
                <div className="small text-muted">{reportType === 'faculty' ? `Faculty data filtered by department: ${departmentFilter}` : `Student data filtered by department: ${departmentFilter}`}</div>
              </div>
            </div>

            <div className="records-badge">{reportType === 'students' ? studentData.filter(s => departmentFilter === 'All' ? true : s.department === departmentFilter).length : facultyData.filter(f => departmentFilter === 'All' ? true : f.department === departmentFilter).length} records</div>
          </div>

          {reportType === 'students' ? (
            <table className="report-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Gender</th>
                  <th>Birthdate</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Home Address</th>
                  <th>Department</th>
                  <th>Course</th>
                  <th>Enrolled Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {studentData
                  .filter(s => departmentFilter === 'All' ? true : s.department === departmentFilter)
                  .slice(0, 50)
                  .map((s) => (
                    <tr key={s.id} className="clickable-row" onClick={() => window.location.assign(`/students/edit/${s.id}`)}>
                      <td>{s.student_number || s.id}</td>
                      <td>{s.name}</td>
                      <td>{s.gender || ''}</td>
                      <td>{s.birthdate || ''}</td>
                      <td>{s.phone || ''}</td>
                      <td>{s.email}</td>
                      <td>{s.home_address || ''}</td>
                      <td>{s.department}</td>
                      <td>{s.course}</td>
                      <td>{s.enrolled_date || ''}</td>
                      <td><span className="badge-active">{s.status || 'active'}</span></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          ) : (
            <table className="report-table">
              <thead>
                <tr>
                  <th>Faculty ID</th>
                  <th>Name</th>
                  <th>Gender</th>
                  <th>Birthdate</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Home Address</th>
                  <th>Department</th>
                  <th>Teaching Course</th>
                  <th>Hired Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {facultyData
                  .filter(f => departmentFilter === 'All' ? true : f.department === departmentFilter)
                  .slice(0, 50)
                  .map((f) => (
                    <tr key={f.id} className="clickable-row" onClick={() => window.location.assign(`/faculty/edit/${f.id}`)}>
                      <td>{f.faculty_number || f.id}</td>
                      <td>{f.name}</td>
                      <td>{f.gender || ''}</td>
                      <td>{f.birthdate || ''}</td>
                      <td>{f.phone || ''}</td>
                      <td>{f.email}</td>
                      <td>{f.home_address || ''}</td>
                      <td>{f.department}</td>
                      <td>{f.course}</td>
                      <td>{f.hired_date || ''}</td>
                      <td><span className="badge-active">{f.status || 'active'}</span></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;

