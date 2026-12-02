# Skillzville – Skill-Swap / Peer Learning App

A full-stack TypeScript and Node.js peer-learning web application that allows users to register, sign in, manage personal teaching offers and learning requests, and discover skills offered by other community members.

## Group Members

- Stephanie Otteson
- Sheilamae Dalisayduremdes
- Louise Rennick/Kate (Kate) Redman

---

## Project Overview

Skillzville connects learners, builders, and creators to swap practical skills. Users can create personal skill listings indicating whether they want to **Teach (Offer)** or **Learn (Request)** a skill, categorize listings across seven domains, filter and search the community directory, and propose skill swaps.

## Minimum Viable Product (MVP)

- Landing page with sign-in, account creation, and 1-click team demo logins
- Simulated user authentication and session persistence
- Personalized user dashboard with summary statistics (`My Skills`, `Teaching`, `Learning`)
- Create, view, edit, and delete personal skills with category, proficiency level, estimated hours, and Teach/Learn type
- Public skill directory with real-time keyword search, category pills, and listing-type filters
- Persistent storage via a custom Node.js REST API (`backend/server.cjs`) backed by `backend/data/skillzvilleSeed.json`

## Stretch Goals

- Incoming swap request management (`Accept` / `Decline` on Dashboard)
- Mutual Match badges when two users' Teach and Learn listings align
- Saved / favourite skills filter
- User profile views and dark mode

## Technology Stack

- **Frontend:** TypeScript (ES2020 modules), HTML5, CSS3 (`frontend/`)
- **Backend & REST API:** Node.js native HTTP server (`backend/server.cjs`) with server-side validation
- **Database:** Local JSON persistence (`backend/data/skillzvilleSeed.json`)
- **Version Control:** Git and GitHub (`wddtechnologies/EveningGroup`)

## Project Structure

```text
EveningGroup/
├── backend/
│   ├── data/
│   │   └── skillzvilleSeed.json   # Persistent JSON database for users and skills
│   └── server.cjs                 # Static file server + validated /api/* REST endpoints
├── frontend/
│   ├── dist/                      # Compiled JavaScript output (generated on build)
│   ├── src/
│   │   ├── models/                # Shared TypeScript interfaces and category constants
│   │   ├── pages/                 # Page controllers (landingAuth, browseSkills, dashboard, postSkill)
│   │   └── services/              # REST API client services (AuthService, SkillDataService)
│   ├── styles/
│   │   └── skillzvilleMain.css    # Shared application stylesheet
│   ├── index.html                 # Landing, sign-in, and registration page
│   ├── browse.html                # Public skill directory with search and filters
│   ├── dashboard.html             # Logged-in user dashboard and skill management
│   ├── postSkill.html             # Create and edit skill listing form
│   └── tsconfig.json              # TypeScript compiler configuration
├── package.json
├── PROJECT-PLAN.md
└── README.md
```

## REST API Endpoints

Running `npm start` launches both the frontend and REST API on `http://localhost:4200`:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/users` | Retrieve registered users (passwords omitted) |
| `POST` | `/api/users` | Register a new user account with validation |
| `POST` | `/api/auth/login` | Authenticate user credentials |
| `GET` | `/api/skills` | Retrieve all skill listings |
| `POST` | `/api/skills` | Create a new skill listing with validation |
| `PATCH` | `/api/skills/:skillId` | Update an existing skill or swap status |
| `DELETE` | `/api/skills/:skillId` | Delete a skill listing |

## Team Responsibilities

| Member / Role | Responsibility |
|---|---|
| **Stephanie Otteson** (Lead / Integration & Browse) | Repository architecture (`frontend/` & `backend/`), REST API validation (`server.cjs`), shared models/services, Landing/Auth, and Browse Directory |
| **Sheilamae Dalisayduremdes** (Forms) | Skill creation and editing form (`postSkill.html` / `postSkillPage.ts`) and input validation |
| **Louise Rennick / Kate Redman** (Dashboard & Scaffold) | Personal dashboard (`dashboard.html` / `dashboardPage.ts`), server scaffold, and project documentation |

## Installation and Setup

1. Clone the shared GitHub repository from the `main` branch:

   ```bash
   git clone -b main https://github.com/wddtechnologies/EveningGroup.git
   ```

2. Navigate to the project directory:

   ```bash
   cd EveningGroup
   ```

3. Ensure you are on the `main` branch and pull the latest changes:

   ```bash
   git switch main
   git pull origin main
   ```

4. Install dependencies, compile TypeScript, and start the server:

   ```bash
   npm install
   npm start
   ```

5. Open the application in your browser:

   **Application URL:** [http://localhost:4200](http://localhost:4200)

### Demo Login Credentials

Use the **1-Click Team Demo Login** buttons on the landing page or sign in with password `password123`:

- `stephanie.otteson@triosstudent.com`
- `sheilamae.dalisayduremdes@triosstudent.com`
- `louise.rennick@triosstudent.com`

### Stopping the Application

Press `Ctrl + C` in the terminal to stop the Node.js server.

## Data Storage & Scope Note

The application persists user registrations and skill listings directly to `backend/data/skillzvilleSeed.json` through the Node.js REST API, while active login sessions are stored in browser `localStorage`. Authentication is simulated for educational demonstration purposes—use fictional accounts and demo passwords only.