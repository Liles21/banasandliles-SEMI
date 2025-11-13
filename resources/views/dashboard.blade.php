<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>EduManage Dashboard</title>
    <link rel="stylesheet" href="{{ asset('css/dashboard.css') }}">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>
<div class="layout">
    <aside class="sidebar">
        <div class="brand">EduManage<br><span class="muted">Profile Management</span></div>
        <nav class="nav">
            <a class="active">Dashboard</a>
            <a>Faculty</a>
            <a>Students</a>
            <a>Reports</a>
            <a>Settings</a>
        </nav>

        <div class="user">
            <img src="https://placehold.co/48x48" alt="avatar" class="avatar">
            <div class="user-info">
                <div class="name">John Doe</div>
                <div class="role">Administrator</div>
            </div>
            <a class="logout">Logout</a>
        </div>
    </aside>

    <main class="main">
        <header class="main-header">
            <h1>Dashboard</h1>
            <p class="subtitle">Overview of students and faculty statistics</p>
        </header>

        <section class="cards">
            <div class="card">
                <div class="card-title">Total Students</div>
                <div class="card-number">764</div>
                <div class="card-meta">+8.2% from last semester</div>
            </div>

            <div class="card">
                <div class="card-title">Total Faculty</div>
                <div class="card-number">165</div>
                <div class="card-meta">+2.1% from last year</div>
            </div>

            <div class="card">
                <div class="card-title">Active Courses</div>
                <div class="card-number">25</div>
                <div class="card-meta">+2 new courses this semester</div>
            </div>

            <div class="card">
                <div class="card-title">Departments</div>
                <div class="card-number">12</div>
                <div class="card-meta">Across all colleges</div>
            </div>
        </section>

        <section class="charts">
            <div class="chart-card">
                <h3>Number of Students per Course</h3>
                <canvas id="barChart"></canvas>
            </div>

            <div class="chart-card">
                <h3>Number of Faculty per Department</h3>
                <canvas id="pieChart"></canvas>
            </div>
        </section>

    </main>
</div>

<script>
    // Bar chart (students per course)
    const barCtx = document.getElementById('barChart').getContext('2d');
    new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: ['Computer Science', 'Mechanical Engineering', 'Business Administration', 'Mathematics', 'Physics'],
            datasets: [{
                label: 'Students',
                backgroundColor: '#ff5722',
                data: [250, 190, 150, 100, 65]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });

    // Pie chart (faculty per department)
    const pieCtx = document.getElementById('pieChart').getContext('2d');
    new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: ['Engineering', 'Computer Science', 'Business', 'Sciences', 'Mathematics'],
            datasets: [{
                data: [45, 38, 32, 28, 22],
                backgroundColor: ['#ff7043', '#009688', '#0b6670', '#ffc107', '#ffb74d']
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
</script>
</body>
</html>
