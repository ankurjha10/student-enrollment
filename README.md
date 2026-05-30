# 🎓 Student Enrollment Form — JsonPowerDB Micro Project

A clean, beginner-friendly yet professionally structured web application that demonstrates **CRUD operations** (Create, Read, Update) using **JsonPowerDB (JPDB)** as the backend database — no server required.

---

## 📋 Project Overview

This project implements a **Student Enrollment Form** that allows a school admin to:
- **Add** a new student record to the database
- **Fetch** an existing student by Roll No
- **Update** an existing student's details
- **Reset** the form to its initial state

The Roll No acts as the **Primary Key**. Every interaction starts with entering the Roll No — the system then decides whether you're creating a new entry or editing an existing one.

---

## ✨ Features

| Feature | Details |
|---|---|
| Smart lookup | Automatically checks JPDB when Roll No is entered |
| Dual mode | Switches between **Save** (new) and **Update** (existing) mode |
| Field control | Only relevant fields & buttons are enabled at each step |
| Validation | Prevents saving/updating when any field is empty |
| Status messages | Colour-coded banner for success / error / info feedback |
| Responsive UI | Fully responsive with Bootstrap 5 grid |
| Clean design | Editorial dark-gold aesthetic with Google Fonts |

---

## 🛠 Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Page structure and semantic markup |
| CSS3 | Custom styling, variables, animations |
| Bootstrap 5 | Responsive grid and utility classes |
| JavaScript (ES5/6) | Application logic |
| jQuery 3.7 | DOM manipulation and AJAX |
| JsonPowerDB | NoSQL cloud database (no backend needed) |
| jpdb-commons.js | Official JPDB helper library |
| Bootstrap Icons | UI icon set |
| Google Fonts | Playfair Display + DM Sans typography |

---

## 📁 Folder Structure

```
student-enrollment/
│
├── index.html          ← Main HTML page (form layout)
│
├── css/
│   └── style.css       ← Custom styles (variables, layout, buttons)
│
├── js/
│   └── index.js        ← All application logic (JPDB CRUD + UI control)
│
└── README.md           ← This file
```

> **Note:** `jpdb-commons.js` is loaded from the official Login2Explore CDN directly in `index.html`. No local copy is needed.

---

## 🚀 How to Run

### Prerequisites
- A modern browser (Chrome, Firefox, Edge)
- A free account on [Login2Explore](https://login2explore.com) to get your **Connection Token**
- The JPDB server must be reachable: `http://api.login2explore.com:5577`

### Steps

1. **Clone or download** this project folder.

2. **Get your Connection Token**
   - Sign up / log in at [https://login2explore.com](https://login2explore.com)
   - Navigate to your dashboard and copy your Connection Token.

3. **Insert your token**
   Open `js/index.js` and replace the placeholder on line 1:
   ```javascript
   const connToken = "<YOUR_CONNECTION_TOKEN>";
   //                 ↑ paste your real token here
   ```

4. **Create the database and table in JPDB**
   - Log into the JPDB Dashboard.
   - Create a database named exactly: `SCHOOL-DB`
   - Create a relation (table) named exactly: `STUDENT-TABLE`
   - (JPDB creates the columns automatically on first insert.)

5. **Open the project**
   Simply open `index.html` in your browser:
   ```
   File → Open → student-enrollment/index.html
   ```
   No local server is required for basic use.

   > If you encounter CORS issues on certain browsers, serve the files with a simple local server:
   > ```bash
   > # Python 3
   > python -m http.server 8080
   > # Then visit: http://localhost:8080
   > ```

---

## 🗄 Database Details

| Property | Value |
|---|---|
| Database Name | `SCHOOL-DB` |
| Relation / Table | `STUDENT-TABLE` |
| Primary Key | `Roll-No` |
| API Base URL | `http://api.login2explore.com:5577` |
| Insert / Update Endpoint | `/api/iml` |
| Retrieval Endpoint | `/api/irl` |

### Fields stored in each record

| Field Name | Type | Description |
|---|---|---|
| `Roll-No` | String | Unique student identifier (Primary Key) |
| `Full-Name` | String | Student's full name |
| `Class` | String | Class / section (e.g. 10-A) |
| `Birth-Date` | Date (YYYY-MM-DD) | Date of birth |
| `Address` | String | Residential address |
| `Enrollment-Date` | Date (YYYY-MM-DD) | Date of enrollment |

---

## 🔄 Application Workflow

```
Page Load
   │
   └─► resetForm()
         Empty form, only Roll-No enabled, all buttons disabled

User enters Roll-No
   │
   └─► getStudent(rollNo)   ← GET_BY_KEY request to JPDB
         │
         ├─ Record NOT found (status 400)
         │     Enable all fields
         │     Enable Save + Reset
         │     Disable Update
         │     Cursor → Full-Name
         │
         └─ Record FOUND (status 200)
               Populate fields
               Disable Roll-No (PK locked)
               Enable Update + Reset
               Disable Save
               Cursor → Full-Name

Save clicked
   └─► validateData() → saveStudent()   ← PUT request → /api/iml → resetForm()

Update clicked
   └─► validateData() → updateStudent() ← UPDATE request → /api/iml → resetForm()

Reset clicked
   └─► resetForm()
```

---

## ⚠️ Important Notes

1. **HTTP only** — The JPDB API at `api.login2explore.com:5577` uses plain HTTP. Some modern browsers block mixed content on HTTPS pages. Always open the project directly as a file or via a plain HTTP local server.

2. **Token security** — Your connection token is placed in the frontend JS file. This is acceptable for learning projects. **Do not use this approach in production** — protect tokens server-side.

3. **JPDB free tier** — The free tier has rate limits and storage limits. It is sufficient for this learning project.

4. **jpdb-commons.js functions used**:
   - `createPUTRequest(token, jsonData, dbName, relName)` — builds an insert payload
   - `createGET_BY_KEYRequest(token, dbName, relName, jsonKey)` — builds a key lookup payload
   - `createUPDATERecordRequest(token, jsonData, dbName, relName, recNo)` — builds an update payload
   - `executeCommandAtGivenBaseUrl(request, baseUrl, apiEndpoint)` — fires the AJAX call

5. **Synchronous AJAX** — The project uses `jQuery.ajaxSetup({ async: false })` around JPDB calls for simplicity, as required by the jpdb-commons.js library's design. This is intentional for beginners; in production, prefer asynchronous patterns.

---

## 📚 Learning Resources

- [JsonPowerDB Documentation](https://login2explore.com/jpdb/docs.html)
- [Bootstrap 5 Docs](https://getbootstrap.com/docs/5.3/)
- [jQuery API](https://api.jquery.com/)

---

*Built as a beginner-friendly JPDB micro project. Structured for clarity, learning, and clean separation of concerns.*