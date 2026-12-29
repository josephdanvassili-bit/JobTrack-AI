\# JobTrack AI 🚀



\*\*An AI-powered internship tracking platform built for students.\*\*



JobTrack AI helps students discover internship opportunities, manage applications, track progress and get AI-assisted career support — all in one place.



\## ✨ Features



\- \*\*User Authentication\*\* – Secure registration and login using JWT.

\- \*\*Dashboard\*\* – View application statistics and internship recommendations.

\- \*\*Internship Discovery\*\* – Browse, search and filter internship opportunities.

\- \*\*Save Internships\*\* – Bookmark opportunities for later.

\- \*\*Application Tracker\*\* – Track applications and update their statuses.

\- \*\*AI Resume Review\*\* – Get AI-assisted feedback on your resume.

\- \*\*AI Internship Matching\*\* – Find opportunities matching your profile.

\- \*\*Profile Management\*\* – Manage personal and academic information.


## 📸 Application Screenshots

### Dashboard
![JobTrack AI Dashboard](screenshots/dashboard.png)

### Internship Discovery
![Internship Listings](screenshots/internships.png)

### Application Tracker
![Application Tracker](screenshots/application-tracker.png)

### AI Resume Review
![AI Resume Review](screenshots/ai-resume-review.png)

\## 🛠️ Tech Stack



\- Java 25

\- Spring Boot 4.2.1

\- HTML, CSS and JavaScript

\- MySQL

\- Spring Data JPA and Hibernate

\- Spring Security and JWT

\- Maven



\## ⚙️ Installation



\### Prerequisites



\- Java 25

\- MySQL Server

\- Git



\### 1. Clone the repository



```bash

git clone https://github.com/josephdanvassili-bit/JobTrack-AI.git

cd JobTrack-AI

```



\### 2. Create the database



```sql

CREATE DATABASE jobtrack\_db;

```



\### 3. Configure application properties



Copy the example configuration:



```powershell

Copy-Item src/main/resources/application-example.properties src/main/resources/application.properties

```



Update your MySQL username, password and JWT secret in `application.properties`.



\### 4. Run the application



```powershell

.\\mvnw.cmd

