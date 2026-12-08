# Academic Calendar

Academic Calendar is a full-stack application for managing departments, academic calendars, calendar events, and dashboard statistics. It includes a Spring Boot REST API and a React-based admin interface.

## Features

- User registration and login
- Admin and student roles
- Department management
- Academic calendar management
- Calendar event management and filtering
- Dashboard statistics
- JWT-based API security
- MySQL persistence with Spring Data JPA
- React admin interface for dashboards, calendars, events, and departments

## Technology Stack

### Backend

- Java 21
- Spring Boot 3.5.14
- Spring Web
- Spring Security
- Spring Data JPA
- MySQL
- Maven
- JSON Web Tokens (JJWT)

### Frontend

- React
- Vite
- Tailwind CSS
- Axios

## Prerequisites

Install the following:

- JDK 21
- Maven 3.9 or newer, if not using the included Maven wrapper
- MySQL 8 or newer
- Node.js 20.19+ or 22.13+ and npm
- An IDE such as IntelliJ IDEA or VS Code (optional)

Verify Java and Maven:

```powershell
java -version
mvn --version
```

## Database Setup

1. Start MySQL.
2. Create the development database:

```sql
CREATE DATABASE academic_calendar_db;
```

3. Open `src/main/resources/application-dev.properties`.
4. Update `spring.datasource.username` and `spring.datasource.password` to match your local MySQL account.

The default development connection is:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/academic_calendar_db
spring.jpa.hibernate.ddl-auto=update
```

Tables are created or updated automatically by Hibernate on application startup.

## Run the Project

Open a terminal in the project directory and use the Maven wrapper.

### Development profile

Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

Windows Command Prompt:

```bat
mvnw.cmd spring-boot:run
```

The `dev` profile is active by default. The application will start at:

```text
http://localhost:8080
```

### Frontend

In a second terminal, from the repository root, configure the API URL and start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Before starting Vite, create `frontend/.env` with:

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

Open the Vite URL shown in the terminal (usually `http://localhost:5173`). Start the backend first and keep it running while using the frontend.

To check or build the frontend:

```powershell
npm run lint
npm run build
```

The frontend's `VITE_API_BASE_URL` setting should point to the running backend. For a different backend address, update `frontend/.env` and restart the Vite development server.

You can also use Maven directly:

```powershell
mvn spring-boot:run
```

To explicitly select the development profile:

```powershell
$env:SPRING_PROFILES_ACTIVE="dev"
.\mvnw.cmd spring-boot:run
```

## Production Profile

Set the following environment variables before starting the `prod` profile:

| Variable | Description |
|---|---|
| `SPRING_PROFILES_ACTIVE` | Set to `prod` |
| `DB_URL` | Full MySQL JDBC URL |
| `DB_USERNAME` | Database username |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Base64-encoded JWT signing secret |
| `JWT_EXPIRATION` | Token lifetime in milliseconds; defaults to `86400000` |

PowerShell example:

```powershell
$env:SPRING_PROFILES_ACTIVE="prod"
$env:DB_URL="jdbc:mysql://localhost:3306/academic_calendar_db"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
$env:JWT_SECRET="your-base64-encoded-secret"
$env:JWT_EXPIRATION="86400000"
.\mvnw.cmd spring-boot:run
```

Use a long, random, and base64-encoded value for `JWT_SECRET` in production.

## Build and Test

Compile and run all tests:

```powershell
.\mvnw.cmd test
```

Build an executable JAR:

```powershell
.\mvnw.cmd clean package
```

Run the packaged application:

```powershell
java -jar target\academic-calendar-0.0.1-SNAPSHOT.jar
```

## API Overview

Base URL:

```text
http://localhost:8080
```

| Area | Base path |
|---|---|
| Authentication | `/api/auth` |
| Departments | `/api/departments` |
| Academic calendars | `/api/academic-calendars` |
| Calendar events | `/api/calendar-events` |
| Dashboard | `/api/dashboard` |

Authentication endpoints include admin/student registration and login. Protected endpoints require the JWT returned by the login endpoint.

## Project Structure

```text
frontend/
 src/
   components/   Reusable interface components
   context/      Shared event and session state
   pages/        Dashboard, calendar, event, and department screens
   utils/        Frontend utilities
academic-calendar/
 src/main/java/com/ggits/academiccalendar/
   controller/   REST controllers
   dto/          Request and response DTOs
   enums/        Domain enums
   exception/    Exception handling
   model/        JPA entities
   repository/   Spring Data repositories
   security/     JWT and Spring Security configuration
   service/      Business logic
```
