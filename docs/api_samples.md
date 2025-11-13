# API Samples (Postman / Axios)

Base URL: http://localhost:8000/api/

## Auth

Register (optional)

POST /api/register

JSON body:

{
  "name": "Admin",
  "email": "admin@example.com",
  "password": "password",
  "password_confirmation": "password"
}

Login

POST /api/login

JSON body:

{
  "email": "admin@example.com",
  "password": "password"
}

Response contains a token. Use header:

Authorization: Bearer 1|xxxxxxxx

## Departments

GET /api/departments

POST /api/departments

{
  "name": "Computer Science",
  "description": "CS Department"
}

## Courses

GET /api/courses

POST /api/courses

{
  "code": "CS101",
  "title": "Intro to Programming",
  "department_id": 1
}

## Majors

GET /api/majors

POST /api/majors

{
  "name": "Information Technology",
  "department_id": 1
}

## Academic Years

GET /api/academic-years

POST /api/academic-years

{
  "name": "2025-2026",
  "is_active": true
}

## Example Axios snippets

// Login and store token
axios.post('/api/login', { email: 'admin@example.com', password: 'password' })
  .then(r => {
    const token = r.data.token;
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  });

// Create a course
axios.post('/api/courses', { code: 'CS101', title: 'Intro to Programming', department_id: 1 })
  .then(r => console.log(r.data));

// Get majors
axios.get('/api/majors').then(r => console.log(r.data));
