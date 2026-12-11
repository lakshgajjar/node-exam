# Employee Attendance API

A beginner-friendly Node.js, Express and MongoDB REST API for faculty attendance.

## 1. Requirements

- Node.js and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- Postman

## 2. Install and run

Open this project folder in VS Code terminal and run:

```bash
npm install
npm start
```

For development with automatic restart:

```bash
npm run dev
```

The server runs at `http://localhost:5000`.

Make sure MongoDB is running. The included `.env` uses:

```env
MONGO_URI=mongodb://127.0.0.1:27017/attendance_api
```

If you use MongoDB Atlas, replace the value of `MONGO_URI` with your Atlas connection string. Keep your `.env` private.

## 3. Folder structure

```text
attendance-api/
|
|-- models/
|   |-- Faculty.js
|   |-- Attendance.js
|
|-- middleware/
|   |-- auth.js
|
|-- .env
|-- .gitignore
|-- package.json
|-- server.js
|-- README.md
```

## 4. Postman testing

Choose **Body > raw > JSON** for requests that have a body.

### A. Register faculty

- Method: `POST`
- URL: `http://localhost:5000/api/auth/register`
- Body:

```json
{
  "name": "Test Faculty",
  "email": "faculty@gmail.com",
  "password": "123456"
}
```

Registration is included so you can create a faculty account before testing login. Passwords are hashed before they are saved.

### B. Faculty login

- Method: `POST`
- URL: `http://localhost:5000/api/auth/login`
- Body:

```json
{
  "email": "faculty@gmail.com",
  "password": "123456"
}
```

Copy the `token` from the response.

### C. Set token for protected APIs

For each protected request, open **Authorization**:

- Type: `Bearer Token`
- Token: paste the token received from login

You can also add this header manually:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### D. Faculty profile (protected)

- Method: `GET`
- URL: `http://localhost:5000/api/auth/profile`

### E. Mark attendance (protected)

- Method: `POST`
- URL: `http://localhost:5000/api/attendance/mark`
- Body:

```json
{
  "status": "Present"
}
```

Use `"Absent"` if required. One faculty member can mark attendance only once per day.

### F. Get today's attendance (protected)

- Method: `GET`
- URL: `http://localhost:5000/api/attendance/today`

### G. Get attendance by date (protected)

- Method: `GET`
- URL: `http://localhost:5000/api/attendance?date=2026-12-10`

Use a date in `YYYY-MM-DD` format. To get all records for the logged-in faculty, use:

`GET http://localhost:5000/api/attendance`

## 5. API list

| Method | Endpoint | Purpose | Protected |
|---|---|---|---|
| POST | `/api/auth/register` | Create faculty account | No |
| POST | `/api/auth/login` | Login and get JWT | No |
| GET | `/api/auth/profile` | Get logged-in faculty | Yes |
| POST | `/api/attendance/mark` | Mark today's attendance | Yes |
| GET | `/api/attendance/today` | Get today's attendance | Yes |
| GET | `/api/attendance?date=YYYY-MM-DD` | Filter attendance by date | Yes |

## Notes

- Login creates a JWT token. Protected routes verify that token in `middleware/auth.js`.
- Each attendance record is connected to the logged-in faculty.
- Attendance is stored with a `YYYY-MM-DD` date.
- This practical marks attendance for the logged-in faculty member.
- Change the sample JWT secret before using this outside a local practical.
