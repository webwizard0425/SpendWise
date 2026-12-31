# SpendWise

SpendWise is a personal finance management application with an AI-assisted chat experience. The repository contains a React frontend and a Java Spring Boot backend.

## Features

The source tree includes UI and backend modules for:

- User sign-in, sign-up, and profile management
- Income, expense, investment, and debt tracking
- Budgets and financial goals
- Financial dashboard, reports, charts, and spending visualizations
- Financial health and budget alerts
- Receipt text extraction in the browser using Tesseract.js
- Astra, an AI chat interface that calls the Google Gemini API

The availability and completeness of individual features depend on their implementation and configuration. See the source code under `frontend/src/` and `src/main/java/com/spendwise/SpendWise/`.

## Technology stack

| Area | Technology |
|---|---|
| Frontend | React 18 |
| Frontend tooling | Vite 5 |
| Backend | Java 21, Spring Boot 3.5.7 |
| REST API | Spring Web |
| Persistence | Spring Data JPA and Hibernate |
| Database driver | MySQL Connector/J |
| Security | Spring Security and JSON Web Tokens (JJWT) |
| AI integration | Google Gemini API, called through Spring WebFlux WebClient |
| Frontend charts | Chart.js and react-chartjs-2 |
| Receipt OCR | Tesseract.js |
| Backend build | Maven |

**Database configuration note:** The current `pom.xml` includes the MySQL JDBC driver, and `src/main/resources/application.properties` configures a local MySQL datasource at `localhost:3306` with schema `jdbc`. The old PostgreSQL instructions and `.env.example` values do not match this configuration. Do not use those PostgreSQL instructions as-is.

## Repository layout

```text
SpendWise/
├── frontend/
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── main.jsx
│       ├── RootApp.jsx
│       ├── api.js
│       ├── SignIn.jsx
│       ├── SignUp.jsx
│       ├── Dashboard.jsx
│       ├── DashboardEnhanced.jsx
│       ├── AstraChat.jsx
│       ├── Reports.jsx
│       ├── Settings.jsx
│       └── components/
├── src/
│   ├── main/
│   │   ├── java/com/spendwise/SpendWise/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── model/
│   │   │   ├── repository/
│   │   │   ├── scheduler/
│   │   │   ├── security/
│   │   │   ├── services/
│   │   │   └── util/
│   │   └── resources/
│   │       ├── application.properties
│   │       └── static/
│   └── test/
├── .mvn/
├── pom.xml
├── mvnw
├── mvnw.cmd
└── build-frontend.ps1
```

### Backend package responsibilities

- `config/`: Spring configuration, including CORS and security.
- `controller/`: HTTP API endpoints.
- `model/`: JPA entity classes representing application data.
- `repository/`: Spring Data repositories for persistence.
- `services/`: business logic used by controllers.
- `security/`: JWT handling and user-details support.
- `scheduler/`: scheduled background work.
- `util/`: shared utility code.

The frontend entry point is `frontend/src/main.jsx`, which mounts the React application through `RootApp.jsx`. `App.jsx` is also present in the repository, but it is not the entry component imported by `main.jsx`.

## Prerequisites

Install the following:

- JDK 21
- Node.js and npm
- MySQL Server
- Git (optional, for cloning the repository)

Check the installations:

```bash
java -version
node --version
npm --version
```

## Configuration before running

### 1. Configure MySQL

The current application configuration expects a MySQL server on `localhost:3306` and a database/schema named `jdbc`.

Create the schema if it does not already exist:

```sql
CREATE DATABASE jdbc;
```

Open `src/main/resources/application.properties` and configure the datasource URL, username, and password for your local MySQL installation. The checked-in file currently contains local credentials; replace them with your own and do not commit real credentials.

For a safer setup, move database credentials, the Gemini API key, and the JWT signing secret to environment-backed Spring properties before deploying. The existing `.env.example` is not currently wired to the datasource properties and contains PostgreSQL settings, so it should not be treated as a working configuration file.

### 2. Configure Gemini

The backend reads the Gemini key from the `GEMINI_API_KEY` environment variable, with a development placeholder fallback in `application.properties`.

Set a valid key in your environment before using the AI chat feature. Never commit an actual API key.

PowerShell:

```powershell
$env:GEMINI_API_KEY = "YOUR_GEMINI_API_KEY"
```

### 3. Configure the JWT secret

Set a strong, private JWT signing secret using `JWT_SECRET`. Do not use the committed development fallback in production.

PowerShell:

```powershell
$env:JWT_SECRET = "REPLACE_WITH_A_LONG_RANDOM_SECRET"
```

## Run the application locally

### Start the backend

From the repository root:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend uses port 8080 by default. The port can be overridden with the `PORT` environment variable.

### Start the frontend

Open a second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite in the terminal. The Vite configuration proxies requests beginning with `/api` to `http://localhost:8080` by default. Set `VITE_API_URL` if the backend runs elsewhere.

## Build

Build the frontend:

```powershell
cd frontend
npm ci
npm run build
```

Vite writes the production frontend files to `frontend/dist`.

Build the backend from the repository root:

```powershell
.\mvnw.cmd clean package
```

The root-level `build-frontend.ps1` helper runs the frontend install/build commands and then runs Maven packaging. The current `pom.xml` does not define the `with-frontend` profile described in the previous README, nor does it configure a Maven frontend plugin. The helper script itself does not contain a copy step from `frontend/dist` to `src/main/resources/static`; therefore, do not assume that the packaged JAR automatically includes the newly built React app without verifying or adding that copy step.

## Important implementation notes

- The checked-in backend configuration uses MySQL, not PostgreSQL.
- The Maven project targets Java 21.
- The frontend and backend can be run independently during development.
- The AI chat requires a valid Gemini API key.
- The receipt scanner uses browser-side Tesseract.js OCR.
- A keep-alive scheduler is configured in `application.properties`; review its implementation and deployment needs before changing its settings.
- Confirm the actual API paths and request/response contracts in the controller classes before integrating another client.

## Security checklist

Before deploying or sharing a production build:

1. Rotate any database password or signing secret that has ever been committed to the repository.
2. Remove credentials and API keys from tracked files and use environment variables or a secret manager.
3. Use a strong, unique JWT secret.
4. Restrict database network access and use a least-privilege database account.
5. Review CORS, authentication, authorization, and error handling.
6. Do not commit local `.env` files or other secret-bearing configuration.

## Tests

Run the backend test suite with:

```powershell
.\mvnw.cmd test
```

Frontend scripts currently define development, build, and preview commands in `frontend/package.json`; no frontend test script is declared there.

## Further development

Useful follow-up improvements include:

- Aligning `.env.example` and `application.properties` around one documented database configuration.
- Adding a verified frontend-to-JAR packaging step, if serving the built React app from Spring Boot is the intended deployment model.
- Adding automated backend and frontend tests.
- Documenting the API endpoints and database relationships from the implemented controllers and entities.
- Adding a Docker Compose setup for local MySQL and application startup.
