# Academic ERP – Faculty Grading & Admin Portal

Spring Boot (backend, `src/`) + React/Vite (frontend, `frontend/`) + MySQL.
Login is with Google OAuth 2.0 / OpenID Connect, with role-based access control (RBAC).

| Role | Who gets it | What they can do |
|------|-------------|------------------|
| **Admin** | Google accounts listed in the `ADMIN_EMAILS` environment variable | Pick a faculty member from a dropdown and see every course they teach |
| **Faculty** (normal user) | Google accounts whose email is in the `employees` table | Pick one of their courses, see enrolled students, assign grades (one student or many at once) |
| User (unregistered) | Any other Google account | Can log in but sees an "Unauthorized Access" page; every data API returns 403 |

Admin and Faculty must use **different** Google accounts. If an email is in both lists, Admin wins.

---

## 1. Database setup

Scripts are in [`database/`](database). Run them in this order on a fresh MySQL 8 server:

```sql
SOURCE database/create_academic_erp.sql;  -- database + tables, primary/unique keys
SOURCE database/alter_academic_erp.sql;   -- foreign keys + composite unique keys
SOURCE database/insert_academic_erp.sql;  -- sample data
```

Before running `insert_academic_erp.sql`, put the Google accounts you will demo with in the `employees` rows.

## 2. Backend (port 8080)

Set these environment variables (in IntelliJ: *Run → Edit Configurations → Environment variables*):

| Variable | Value |
|----------|-------|
| `GOOGLE_CLIENT_ID` | OAuth client ID from Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret |
| `ADMIN_EMAILS` | Admin Google account(s), comma-separated |

In Google Cloud Console, the authorised redirect URI must be
`http://localhost:8080/login/oauth2/code/google`.

The database URL, username and password are in `src/main/resources/application.yaml`.

```powershell
./mvnw spring-boot:run
```

## 3. Frontend (port 5173)

```powershell
cd frontend; npm install; npm run dev
```

Open http://localhost:5173 and choose **Continue with Google**.

## 4. Tests

`SecurityAndErrorHandlingTests` checks the role rules and the error responses. It mocks the services, so it needs no database and no Google account:

```powershell
./mvnw test -Dtest=SecurityAndErrorHandlingTests
```

(`AcademicErpApplicationTests` starts the full application, so it needs MySQL and the environment variables above.)

---

## REST API

| Method | URL | Role | Purpose |
|--------|-----|------|---------|
| GET | `/api/me` | any logged-in user | Email, name and role (`ADMIN` / `FACULTY` / `USER`); the frontend uses it to choose the dashboard |
| GET | `/api/csrf` | any logged-in user | CSRF token for PUT requests and logout |
| GET | `/api/admin/faculty` | ADMIN | All faculty members (for the dropdown) |
| GET | `/api/admin/faculty/{facultyId}/courses` | ADMIN | Courses taught by the selected faculty member |
| GET | `/api/faculty/courses` | FACULTY | Courses taught by the logged-in faculty member |
| GET | `/api/faculty/courses/{courseId}/students` | FACULTY | Students enrolled in the course, with their grades |
| PUT | `/api/faculty/courses/{courseId}/students/{studentId}/grade` | FACULTY | Grade one student |
| PUT | `/api/faculty/courses/{courseId}/grades` | FACULTY | Give the same grade to several students |
| GET | `/api/grades` | FACULTY, ADMIN | Grade scale (A, A-, B+ …) |
| POST | `/logout` | logged-in user | Log out (needs the CSRF token) |

## Error handling (exception flow)

Every error comes back as JSON `{timestamp, status, error, message, path}`. The frontend shows the `message` text.

| Situation | Status | Where it is handled |
|-----------|--------|---------------------|
| API called without logging in / session expired | 401 → frontend goes back to the login page | `SecurityConfig` (authentication entry point) |
| Wrong role (e.g. faculty calls `/api/admin/**`) | 403 | `SecurityConfig` (access-denied handler) |
| Missing or invalid CSRF token | 403 | `SecurityConfig` |
| Faculty opens a course they do not teach | 403 | `StudentGradeService` → `UnauthorizedAccessException` |
| Unknown faculty / grade, or student not enrolled | 404 | services → `ResourceNotFoundException` |
| Validation (no grade, no students, comments over 1000 characters, duplicate student) | 400 | DTO annotations, `GlobalExceptionHandler` |
| Non-numeric ID in the URL, malformed JSON | 400 | `GlobalExceptionHandler` |
| Database constraint violation | 409 | `GlobalExceptionHandler` |
| Google login cancelled or failed | redirect to login page with a message | `SecurityConfig.failureUrl`, `login.jsx` |
| Logged in with an unregistered Google account | "Unauthorized Access" page | `CustomOidcUserService` (ROLE_USER), `Dashboard.jsx` |

---

## Project structure

```
src/main/java/com/esd/academic_erp/
  config/       SecurityConfig (RBAC, CORS, CSRF, OAuth2 login), CustomOidcUserService (assigns roles)
  controller/   REST endpoints: AdminController, FacultyController, StudentGradeController,
                GradeController, UserController (/api/me), CsrfController
  service/      Business logic: FacultyService, StudentGradeService, GradeService
  repository/   Spring Data JPA repositories
  entity/       JPA entities mapped to the tables
  dto/          Request/response objects (with validation annotations)
  exception/    Custom exceptions + GlobalExceptionHandler
database/       create_ / alter_ / insert_ SQL scripts
frontend/src/
  api.js               fetch helpers (session cookie, CSRF, error messages, logout)
  login.jsx            Google login page
  Dashboard.jsx        Loads /api/me and shows the right dashboard for the role
  AdminDashboard.jsx   Faculty dropdown → courses table
  FacultyDashboard.jsx Course → students → assign grades
```

## Where to change what

| To… | Change these places |
|-----|---------------------|
| Add a column to an existing table (e.g. show course *description* to the admin) | `database/alter_…sql` → entity (`Course`) → DTO (`CourseResponse`) → service mapping (`FacultyService`) → React table (`AdminDashboard.jsx`) |
| Add a new API endpoint | Repository method (if needed) → service method → controller method → URL rule in `SecurityConfig` if it needs a role → call it from React through `api.js` |
| Add a new role | `CustomOidcUserService` (assign `ROLE_X`) → `SecurityConfig` (`hasRole("X")`) → `UserController` (report it) → `Dashboard.jsx` (render a view for it) |
| Change who is admin | `ADMIN_EMAILS` environment variable, nothing in the code |
| Add a new validation rule | Annotation on the request DTO (e.g. `@Size`); for business rules, throw an exception in the service. `GlobalExceptionHandler` turns it into a 4xx response |
| Change an error message or status code | The exception thrown in the service, or its handler in `GlobalExceptionHandler` |
| Change the frontend/backend URLs | `FRONTEND_URL` in `SecurityConfig`, `API_URL` in `frontend/src/api.js` |
