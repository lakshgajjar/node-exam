# Employee Attendance API

A simple REST API for faculty registration, login, and attendance management using Node.js, Express, MongoDB, and JWT.

## Features

- Faculty registration and login
- JWT authentication
- View faculty profile
- Mark daily attendance as Present or Absent
- View today's attendance
- View attendance by date

## Technologies

- Node.js
- Express.js
- MongoDB and Mongoose
- JWT
- bcryptjs
- dotenv

## Installation

1. Open the project folder in VS Code.
2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

4. Start the server:

```bash
npm start
```

The API runs at `http://localhost:5000` after MongoDB connects successfully.

## API Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/` | Check whether the API is running | No |
| POST | `/api/auth/register` | Register a faculty account | No |
| POST | `/api/auth/login` | Login and receive a JWT token | No |
| GET | `/api/auth/profile` | Get logged-in faculty profile | Yes |
| POST | `/api/attendance/mark` | Mark today's attendance | Yes |
| GET | `/api/attendance/today` | Get today's attendance | Yes |
| GET | `/api/attendance?date=YYYY-MM-DD` | Get attendance for a date | Yes |
| GET | `/api/attendance` | Get all attendance for the logged-in faculty | Yes |

## Postman Testing

1. Register a faculty account using `POST /api/auth/register` with JSON body:

```json
{
  "name": "Test Faculty",
  "email": "faculty@example.com",
  "password": "123456"
}
```

2. Login using `POST /api/auth/login` with the same email and password.
3. Copy the `token` from the login response.
4. For protected endpoints, open **Authorization** in Postman, choose **Bearer Token**, and paste the token.
5. Mark attendance using `POST /api/attendance/mark`. Optional JSON body:

```json
{
  "status": "Present"
}
```

Use `Present` or `Absent` as the status.
6. Test the GET attendance endpoints listed above.

Base URL: `http://localhost:5000`

<img width="1837" height="1075" alt="Screenshot 2026-12-11 125144" src="https://github.com/user-attachments/assets/45675686-890c-4787-b02d-aa0be824715d" />
<img width="1916" height="1060" alt="Screenshot 2026-12-11 125517" src="https://github.com/user-attachments/assets/3213f173-11eb-4db1-a1b0-ba6aad881d26" />
<img width="1851" height="1050" alt="Screenshot 2026-12-11 125634" src="https://github.com/user-attachments/assets/40b6d3ee-be75-413f-bf7d-b0876625a64a" />


## Project Structure

```text
attendance-api-3/
├── middleware/
│   └── auth.js
├── models/
│   ├── Attendance.js
│   └── Faculty.js
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Notes

- MongoDB must be connected before the API can start.
- Attendance can be marked only once per faculty per day.
- Keep your `.env` file and JWT secret private. Do not upload passwords or database credentials to GitHub.
