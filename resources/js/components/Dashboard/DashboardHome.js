import React, { useEffect, useState } from "react";
import axios from "axios";
import { Bar, Pie } from "react-chartjs-2";
import { useNavigate } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

  ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const DashboardHome = () => {
  const [summary, setSummary] = useState(null);
  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
  const navigate = useNavigate();

  useEffect(() => {
    axios.get("/dashboard-summary", { headers }).then((res) => setSummary(res.data));
  }, []);

  if (!summary) return <p>Loading dashboard...</p>;

  // Show only four cards in this specific order and without any subtext lines
  const cards = [
    { label: "Total Faculty", value: summary.faculties, icon: "👥", color: "success" },
    { label: "Total Students", value: summary.students, icon: "🎓", color: "primary" },
    { label: "Active Departments", value: summary.departments, icon: "🏢", color: "info" },
    { label: "Active Courses", value: summary.courses, icon: "📘", color: "warning" },
  ];

  return (
  <div className="dashboard-home container-wide">
      <div className="top-cards row gx-3">
        {cards.map((card, i) => (
          <div key={i} className="col-md-3 mb-3">
            <div className={`stat-card card h-100 border-0 shadow-sm`}>
              <div className="card-body d-flex justify-content-between align-items-start">
                <div>
                  <p className="stat-label text-muted" style={{marginBottom: 6}}>{card.label}</p>
                  <h3 className="stat-value">{card.value}</h3>
                </div>
                <div className="stat-icon" aria-hidden>
                  <span style={{ fontSize: "1.8rem" }}>{card.icon}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="charts row mt-4 gx-4">
        <div className="col-lg-7 mb-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Students per Department</h5>
              <Bar
                data={{
                  labels: (summary.students_by_department_items || []).map(i => i.code || i.name),
                  datasets: [
                    {
                      label: "Students",
                      data: (summary.students_by_department_items || []).map(i => i.count),
                      backgroundColor: '#5b8def',
                      borderRadius: 6,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  plugins: { legend: { display: false } },
                  onClick: (evt, elements) => {
                    if (!elements.length) return;
                    const idx = elements[0].index;
                    const src = summary.students_by_department_items || [];
                    const item = src[idx];
                    if (item) {
                      // navigate to students list filtered by department
                      navigate(`/students?department_id=${item.id}`);
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>

        <div className="col-lg-5 mb-4">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Faculty by Department</h5>
              <div style={{height: 320}}>
                <Pie
                  data={{
                    labels: summary.faculty_by_department_items.map(i => i.name),
                    datasets: [
                      {
                        data: summary.faculty_by_department_items.map(i => i.count),
                        backgroundColor: ['#ff5a1f', '#00a79d', '#0b6670', '#ffc107', '#0b3b4a'],
                        hoverOffset: 6,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: 'right', labels: { boxWidth: 12 } },
                      tooltip: { enabled: true },
                    },
                    onClick: (evt, elements) => {
                      if (!elements.length) return;
                      const idx = elements[0].index;
                      const item = summary.faculty_by_department_items[idx];
                      if (item) {
                        navigate(`/faculty?department_id=${item.id}`);
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
