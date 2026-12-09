# Employee Attendance API

## Setup
```
npm install
npm start        # make sure MongoDB is running
```

## Postman Tests
| # | Method | URL | Body / Header |
|---|--------|-----|---------------|
| 1 | POST | /api/auth/register | `{"name":"Dr. Shah","email":"shah@college.com","password":"123456","department":"CS"}` |
| 2 | POST | /api/auth/login | `{"email":"shah@college.com","password":"123456"}` → copy `token` |
| 3 | POST | /api/attendance/mark | Header `Authorization: Bearer <token>`, body `{"status":"Present"}` |
| 4 | POST | /api/attendance/mark (again) | → 409 already marked |
| 5 | GET | /api/attendance/today | Bearer token |
| 6 | GET | /api/attendance?date=2026-12-09 | Bearer token |
| 7 | GET | /api/attendance/today | No token → 401 |
