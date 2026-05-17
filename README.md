# ⚡ TaskFlow — Modern Task Manager

> A full-stack task management application built with **Spring Boot**, **SQLite**, **HTML**, **CSS**, and **JavaScript** — featuring a stunning dark/light mode UI.

![Java](https://img.shields.io/badge/Java-25-orange?style=flat-square&logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.0-brightgreen?style=flat-square&logo=springboot)
![SQLite](https://img.shields.io/badge/SQLite-3.47-blue?style=flat-square&logo=sqlite)
![License](https://img.shields.io/badge/License-MIT-purple?style=flat-square)

---

## 📸 Screenshots

| Dark Mode | Create Task Modal |
|:---------:|:-----------------:|
| ![Dark Mode Dashboard](docs/dark_mode.png) | ![Create Task](docs/modal.png) |

---

## ✨ Features

- 🌙 **Dark / Light Mode** — toggle with one click, preference saved in localStorage
- ✅ **Full CRUD** — Create, Read, Update, Delete tasks
- 🔍 **Live Search** — filter tasks as you type
- 🗂️ **Filter by Status** — To Do, In Progress, Completed
- 🎯 **Filter by Priority** — High, Medium, Low
- 📊 **Stats Dashboard** — animated counters for task metrics
- ⊞ **Grid / List View** — switch between card grid and compact list
- 📅 **Due Date Tracking** — highlights overdue tasks in red
- 🏷️ **Categories** — tag tasks with custom categories
- 🔔 **Toast Notifications** — real-time success/error feedback
- 🗑️ **Delete Confirmation** — prevents accidental deletions
- 📱 **Responsive Design** — works on desktop, tablet, and mobile

---

## 🛠️ Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| **Frontend**| HTML5, CSS3 (Vanilla), JavaScript |
| **Backend** | Java 25, Spring Boot 3.5          |
| **Database**| SQLite (via Hibernate JPA)        |
| **ORM**     | Spring Data JPA + Hibernate 6     |
| **Build**   | Maven Wrapper (`./mvnw`)          |
| **Server**  | Apache Tomcat (embedded)          |

---

## 📁 Project Structure

```
demoProject/
├── src/
│   ├── main/
│   │   ├── java/com/demo/taskmanager/
│   │   │   ├── TaskmanagerApplication.java   # Spring Boot entry point
│   │   │   ├── controller/
│   │   │   │   └── TaskController.java       # REST API endpoints
│   │   │   ├── service/
│   │   │   │   └── TaskService.java          # Business logic
│   │   │   ├── repository/
│   │   │   │   └── TaskRepository.java       # JPA repository
│   │   │   └── model/
│   │   │       └── Task.java                 # Task entity
│   │   └── resources/
│   │       ├── application.properties        # SQLite config
│   │       └── static/
│   │           ├── index.html                # Frontend UI
│   │           ├── style.css                 # Styling + themes
│   │           └── app.js                    # Frontend logic
├── taskmanager.db                            # SQLite database file (auto-created)
├── pom.xml                                   # Maven dependencies
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Java 21+** (project uses Java 25, adjust `pom.xml` → `<java.version>` if needed)
- **Internet connection** (first run downloads Maven dependencies automatically)
- No need to install Maven — the Maven Wrapper (`./mvnw`) is included!

---

### Installation & Running

**1. Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
```

**2. Run the application**
```bash
# On Linux / macOS
./mvnw spring-boot:run -DskipTests

# On Windows
mvnw.cmd spring-boot:run -DskipTests
```

**3. Open your browser**
```
http://localhost:8080
```

That's it! The SQLite database (`taskmanager.db`) is created automatically on first run.

---

## 🔌 REST API Reference

Base URL: `http://localhost:8080/api/tasks`

| Method   | Endpoint              | Description              |
|----------|-----------------------|--------------------------|
| `GET`    | `/api/tasks`          | Get all tasks            |
| `GET`    | `/api/tasks?status=TODO` | Filter by status      |
| `GET`    | `/api/tasks?priority=HIGH` | Filter by priority  |
| `GET`    | `/api/tasks/{id}`     | Get single task          |
| `POST`   | `/api/tasks`          | Create new task          |
| `PUT`    | `/api/tasks/{id}`     | Update existing task     |
| `DELETE` | `/api/tasks/{id}`     | Delete task              |
| `GET`    | `/api/tasks/stats`    | Get task statistics      |
| `GET`    | `/api/tasks/categories` | Get all categories     |

### Example — Create Task

```bash
curl -X POST http://localhost:8080/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build awesome app",
    "description": "Use Spring Boot and SQLite",
    "status": "IN_PROGRESS",
    "priority": "HIGH",
    "category": "Work",
    "dueDate": "2026-06-01"
  }'
```

### Task JSON Schema

```json
{
  "id": 1,
  "title": "Task title",
  "description": "Optional description",
  "status": "TODO | IN_PROGRESS | DONE",
  "priority": "LOW | MEDIUM | HIGH",
  "category": "Optional category",
  "dueDate": "YYYY-MM-DD",
  "createdAt": "2026-05-17T22:53:00",
  "updatedAt": "2026-05-17T22:53:00"
}
```

---

## ⚙️ Configuration

Edit `src/main/resources/application.properties`:

```properties
# Change port (default: 8080)
server.port=8080

# SQLite database file location
spring.datasource.url=jdbc:sqlite:taskmanager.db

# Show SQL in console (set to false to hide)
spring.jpa.show-sql=true

# Auto-update schema on startup
spring.jpa.hibernate.ddl-auto=update
```

---

## 🎨 UI Themes

The app ships with two polished themes:

| | Dark Mode | Light Mode |
|---|---|---|
| **Background** | Deep navy `#0d0f14` | Soft grey `#f4f6fb` |
| **Accent** | Indigo `#6366f1` | Indigo `#6366f1` |
| **Toggle** | 🌙 button in sidebar | ☀️ button in sidebar |

Theme preference is saved automatically in `localStorage`.

---

## 🏗️ Building for Production

To package as a runnable JAR:
```bash
./mvnw package -DskipTests
java -jar target/taskmanager-0.0.1-SNAPSHOT.jar
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

Made with ❤️ using Spring Boot + SQLite + Vanilla JS

---

> ⭐ If you found this project helpful, please give it a star on GitHub!
