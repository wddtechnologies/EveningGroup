# EveningGroup
Application Name: Skillzville App 
Skill‑Swap / Peer Learning App 

The Skill-Swap application will be developed using Angular for the front end and JSON Server as a local REST API and database. The application will allow users to register, log in, manage their personal skills and discover skills offered by other users.
------------------------------------------------------------------------------

# Group Members : 

- Stephanie Otteson
- Sheilamae Dalisayduremdes
- Louise Rennick/Kate (Kate) Redman

# Skill-Swap / Peer Learning App

## Project Overview

Skill-Swap is a web-based peer learning application that allows users to share their knowledge, discover new skills and connect with other learners. Users can create personal skill listings indicating whether they would like to teach or learn a particular skill.

The application is developed using Angular, TypeScript, Bootstrap and JSON Server. A local JSON database provides persistent storage for users, skills and categories.

## Project Objectives

- Develop a component-based Angular application.
- Implement CRUD operations using a REST API.
- Implement simulated user authentication.
- Create reusable components and services.
- Implement form validation and data filtering.
- Practise collaborative development using Git and GitHub.

## Minimum Viable Product (MVP)

- Welcome page with login and registration options.
- User registration with first name, last name, email, password and initial skill information.
- User login and logout.
- Personalized user dashboard.
- Create, view, edit and delete personal skills.
- Categorize skills.
- Select skill proficiency level.
- Identify skills as Teach or Learn.
- Browse skill listings from all registered users.
- Filter skills by category.
- Persist data using JSON Server.

## Stretch Goals

- Match users who want to teach and learn the same skill.
- Simulated contact functionality.
- Keyword search and advanced filtering.
- User profiles.
- Favourite skills.
- Dashboard statistics.
- Dark mode.

## Technology Stack

- Angular
- TypeScript
- HTML5 and CSS3
- Bootstrap
- Angular Router
- Reactive Forms
- HttpClient
- JSON Server
- Git and GitHub

## Application Architecture

The application uses standalone Angular components, shared services and TypeScript interfaces.

### Pages

- Welcome
- Login
- Registration
- Dashboard
- Browse Skills

### Reusable Components

- Navigation Bar
- Footer
- My Skills
- Skill Form
- Skill Card
- Category Filter

### Services

- AuthService
- UserService
- SkillService
- CategoryService

### Data Models

- User
- Skill
- Category

## Data Storage

The application uses a local db.json file containing three collections: users, skills and categories.

Each skill is associated with a registered user through a userId and a category through a categoryId.

JSON Server provides REST API endpoints for retrieving, creating, updating and deleting records.

Authentication is simulated for educational purposes. Only fictional user information and demonstration credentials will be used.

## Team Responsibilities

| Role | Responsibility |
|---|---|
| Authentication Developer | Welcome, login, registration and authentication |
| Dashboard Developer | Personal dashboard, skill management and CRUD operations |
| Browse Skills Developer | Public skill listings, category filtering and skill cards |
| Integration Developer | Database, shared services, models, navigation and testing |

## Dashboard Developer Responsibilities

The dashboard developer is responsible for creating a personalized dashboard that displays the logged-in user's information and personal skill listings.

The dashboard will allow users to:

- View their personal skills.
- Add new skills.
- Edit existing skills.
- Delete skills.
- Select a skill category.
- Select a skill proficiency level.
- Identify whether they want to teach or learn a skill.
- Navigate to the Browse Skills page.

The dashboard will use reusable Angular components, Reactive Forms and shared services to communicate with JSON Server.

## Installation and Setup

1. Clone the shared GitHub repository from the `main` branch.

   ```bash
   git clone -b main YOUR_REPOSITORY_URL
   ```

2. Navigate to the project directory.

   ```bash
   cd EveningGroup-Student1
   ```

3. Ensure you are on the `main` branch.

   ```bash
   git switch main
   ```

4. Pull the latest changes from GitHub.

   ```bash
   git pull origin main
   ```

5. Ensure the project directory contains the `package.json` file.

6. Install the required dependencies.

   ```bash
   npm install
   ```

7. Start the application.

   ```bash
   npm start
   ```

8. Open the application in your web browser.

   **Application URL:** [http://localhost:4200](http://localhost:4200)

### Updating an Existing Local Repository

If you have already cloned the repository, run the following commands from the project directory:

```bash
git switch main
git pull origin main
npm install
npm start
```

### Data Storage

The application uses a local JSON file for initial sample data and browser local storage for data persistence. A separate JSON Server is not required.

### Stopping the Application

Press `Ctrl + C` in the terminal to stop the local development server.

## GitHub Collaboration

Each group member will work on a separate feature branch.

- feature/authentication
- feature/dashboard
- feature/browse-skills
- feature/data-services

All completed features will be reviewed through GitHub pull requests before being merged into the main branch.

## Project Completion Criteria

The project will be considered complete when all MVP features are implemented, integrated and tested. Users must be able to register, log in, manage their personal skills and browse skills from other users.

Stretch goals will be implemented after all core functionality is working.



