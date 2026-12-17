<div align="center">

<img src="frontend/public/favicon.svg" width="84" alt="Hope Haven logo">

# Hope Haven

**A children's welfare management system for care teams in Kigali, Rwanda.**

Child profiles, health, school progress, family care and support, together in one friendly workspace.


<img width="1853" height="913" alt="image" src="https://github.com/user-attachments/assets/ecb67dc2-18ec-4fed-a6cb-abf5350ed053" />


</div>

> **Demo data only.** All names and records in this project are fictional. Do not enter real children's information in a demo installation.

## Contents

[Features](#features) · [Screenshots](#screenshots) · [Technologies](#technologies) · [Run it](#run-it) · [Sign in](#sign-in) · [API](#api) · [Tests](#tests) · [Project structure](#project-structure) · [Problems and solutions](#problems-and-solutions)

## Features

**Public website**
- Home, About, Gallery, Sponsor and Contact pages.
- Sponsor form for a one-time gift or a monthly sponsorship. It is a presentation form: it saves a record, and no money is transferred.
- Contact form, and a request form for new staff accounts.

**Care team workspace**
- Dashboard with every child's face, open alerts, upcoming reviews and the next birthdays.
- Child directory with photos, search and a status filter. Add, edit and remove profiles.
- Health, education and family care records, each linked to a child.
- Alerts with a priority and a due date.

**Administrators only**
- Staff, donations, sponsors and contact messages.
- Reports, and export of any list as a CSV file.
- Approval of new staff accounts.

**Made to be safe and easy to use**
- Passwords are hashed, and the server checks the role on every request.
- Forms are validated in the browser and again on the server.
- Works on computers, tablets and phones.
- The people are original drawings. A drawn portrait appears when a child has no photo, and a drawing replaces a website photo when there is no internet.

## Screenshots

| Dashboard | Children |
|---|---|
<img width="1853" height="913" alt="image" src="https://github.com/user-attachments/assets/a5acb7d2-f930-4658-909f-375d52d7f85a" />
<img width="1848" height="903" alt="image" src="https://github.com/user-attachments/assets/ac18a08a-8e70-4257-be29-aeef9561cbda" />

|<img width="1849" height="915" alt="image" src="https://github.com/user-attachments/assets/8bfbd3d1-b998-414b-8628-8928bfa75afb" /> 


 |

| Education records | On a phone |
|---|---|
| <img width="1865" height="906" alt="image" src="https://github.com/user-attachments/assets/b9fcab4c-0ee8-494b-a46f-38012d2850da" />
<img width="1860" height="907" alt="image" src="https://github.com/user-attachments/assets/345b426a-5086-40dd-b2c5-696c19fa7614" />



 |

## Technologies

| Part | Built with |
|---|---|
| Frontend | React 18, Vite 6, plain CSS, Lucide icons |
| Backend | Java 17, Spring Boot 3.4, Spring Data JPA, Bean Validation |
| Database | MySQL 8 or MariaDB (XAMPP). H2 for a demo without a database server |

```mermaid
flowchart LR
    A[React app<br>localhost:5173] -- JSON, session cookie --> B[Spring Boot API<br>localhost:8080]
    B -- JPA / Hibernate --> C[(MySQL<br>hopehaven_db)]
```

## Run it

You need **Java 17+**, **Maven 3.8+**, **Node.js 18+** and **MySQL 8+** (or XAMPP).

**1. Get the project.** Clone or download it, then open a terminal in its folder.

**2. Start MySQL.** In XAMPP, press **Start** next to MySQL. The app creates the `hopehaven_db` database, the tables and the sample data by itself.

**3. Start the backend.**

```powershell
cd backend
mvn spring-boot:run
```

The app signs in to MySQL as `root` with no password, which is the XAMPP default. If yours is different, set it first in the same terminal:

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your-mysql-password"
```

**4. Start the frontend** in a second terminal.

```powershell
cd frontend
npm install
npm run dev
```

**5. Open http://localhost:5173**

<details>
<summary><b>No MySQL? Run the demo without it</b></summary>

The `presentation` profile keeps the data in a file instead of MySQL. Use this command in step 3:

```powershell
mvn "-Dspring-boot.run.profiles=presentation" spring-boot:run
```

</details>

<details>
<summary><b>Start both parts from VS Code</b></summary>

Run `npm install` once in `frontend`. Then open **Run and Debug** and choose **Hope Haven (MySQL)** or **Hope Haven (Local Presentation)**.

</details>

<details>
<summary><b>Settings</b></summary>

| Variable | Use | Default |
|---|---|---|
| `DATABASE_URL` | Full database address | `jdbc:mysql://localhost:3306/hopehaven_db…` |
| `DB_USERNAME`, `DB_PASSWORD` | MySQL account | `root`, empty |
| `HOPEHAVEN_ADMIN_EMAIL`, `HOPEHAVEN_ADMIN_PASSWORD` | First administrator, read at the first start | See [Sign in](#sign-in) |
| `SERVER_ADDRESS` | Address the API listens on | `127.0.0.1` |
| `VITE_API_BASE_URL` | API address for the frontend, in `frontend/.env.local` | `http://localhost:8080/api` |

</details>

## Sign in

Choose **Staff sign in**, then **Administrator**:

| Email | Password |
|---|---|
| `admin@hopehaven.local` | `HopeHavenDemo123!` |

This password is public, so the API only accepts connections from your own computer. Set your own before you change `SERVER_ADDRESS`.

New staff choose **Create a staff account**. An administrator approves them under **Access requests**.

## API

All addresses start with `http://localhost:8080/api`. Sign in first, except for the routes marked *public*.

| Method | Route | Use |
|---|---|---|
| POST | `/auth/login`, `/auth/logout`, `/auth/register` | Sign in, sign out, request an account (*public*) |
| GET | `/auth/me` | The signed-in user |
| GET, PUT | `/auth/staff-accounts`, `/auth/staff-accounts/{id}/access` | Approve accounts (admin) |
| GET, POST, PUT, DELETE | `/children`, `/children/{id}` | Child profiles |
| GET, POST, PUT, DELETE | `/records/health`, `/records/education`, `/records/alerts`, `/records/family-care` | Care records |
| GET, POST, PUT, DELETE | `/records/staff`, `/records/donations`, `/records/sponsors` | Management records (admin) |
| GET | `/records/inquiries` | Contact messages (admin) |
| POST | `/uploads/photo` | Child photo: JPEG, PNG or WebP, up to 5 MB |
| POST | `/contact`, `/support/demo` | Contact form, sponsor form (*public*) |

## Tests

```powershell
cd backend
mvn test
```

The 23 tests cover child profiles, records, roles and validation. They do not need MySQL.

## Project structure

```text
├── backend/             Spring Boot API
│   └── src/main/java/com/hopehaven/
│       ├── config/      security, CORS, first administrator
│       ├── controller/  REST routes
│       ├── model/       database entities and sample data
│       └── repository/  database access
├── frontend/            React app
│   └── src/
│       ├── art/         drawings of the children and adults
│       ├── components/  public pages and workspace
│       └── site.css     colours and layout
└── docs/screenshots/    pictures in this README
```

## Problems and solutions

| Message | What to do |
|---|---|
| `Communications link failure` | Start MySQL and check that it uses port 3306. |
| `Access denied for user` | Set the right `DB_USERNAME` and `DB_PASSWORD`. |
| `Port 8080 was already in use` | Close the other copy of the backend. |
| `Hope Haven API is not responding` | Start the backend, then reload the page. |
| `The 5.5.5 version … is no longer supported` | Nothing: this warning from XAMPP's MariaDB is harmless. |

## Credits

Design credit: **Igiraneza Diane**.

Website photos come from [Unsplash](https://unsplash.com) and are illustrative: they do not show children in care. Icons by [Lucide](https://lucide.dev). Fonts: Grandstander and Nunito Sans.
