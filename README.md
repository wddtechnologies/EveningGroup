# Skillzville – Skill-Swap / Peer Learning App

A full-stack TypeScript and Node.js peer-learning web application that allows users to register, sign in, manage personal teaching offers and learning requests, connect with peers, and discover skills across the community.

## Group Members

* Stephanie Otteson
* Sheilamae Dalisayduremdes
* Louise Rennick/Kate (Kate) Redman

---

## Project Overview

Skillzville connects learners, builders, and creators to swap practical skills. Users can create personal skill listings indicating whether they want to **Teach (Offer)** or **Learn (Request)** a skill, categorize listings across seven domains, filter and search the community directory, send connection/swap messages, and manage incoming swap requests from their personal dashboard.

## Implemented Features (MVP & Completed Workflows)

* **Authentication & Demo Access:** Landing page with sign-in, account creation, and 1-click team demo logins backed by persistent session state.
* **Personalized Dashboard:** Summary statistics (`My Skills`, `Teaching`, `Learning`), listing management (edit and delete), and incoming swap request controls (`Accept Swap` / `Decline`).
* **Skill Editor:** Create and update personal skill listings with category, proficiency level, estimated hours, and Teach/Learn listing type.
* **Community Skill Directory:** Public browse page with real-time keyword search, category `<select>` dropdown filter, listing-type toggle (`All Listings`, `Skills Offered`, `Want to Learn`), and one-click **Propose Swap** with toast notifications.
* **Connect & Swap Request Form (`contact.html`):** Dedicated connection form with pre-filled swap summaries, form validation, live character counter, and simulated request submission.
* **Unified Navy-to-Teal Design System:** Cohesive sticky navigation bar with custom swap logo mark, hero banners, and responsive layouts across all five pages.
* **Validated REST API:** Custom Node.js HTTP server (`backend/server.cjs`) with input validation, structured HTTP error responses, and JSON persistence (`backend/data/skillzvilleSeed.json`).

## Planned Stretch Goals (Next Sprint)

* **Saved / Bookmarked Skills:** Allow users to mark favourite listings on the Browse page and filter or view saved skills.
* **Star Ratings & Peer Reviews:** Add review and star-rating functionality after completed skill swaps.
* **User Avatars & Profile Photos:** Support uploading or selecting profile pictures displayed on user profiles and skill cards.
* **Dark Mode Theme Toggle:** Add a persistent light/dark theme switcher across all pages.
* **Password Enhancements:** Add password strength indicators, show/hide password toggles, and password hashing/update support.
* **Mutual Match Badges & Outgoing Requests:** Highlight reciprocal Teach/Learn matches on Browse and display outgoing swap requests on the Dashboard.

## Technology Stack

* **Frontend:** TypeScript (ES2020 modules), HTML5, CSS3 (`frontend/`)
* **Backend & REST API:** Node.js native HTTP server (`backend/server.cjs`) with server-side validation
* **Database:** Local JSON persistence (`backend/data/skillzvilleSeed.json`)
* **Version Control:** Git and GitHub (`wddtechnologies/EveningGroup`)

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
│   │   ├── pages/                 # Page controllers (landingAuth, browseSkills, dashboard, postSkill, contact)
│   │   └── services/              # REST API client services (AuthService, SkillDataService)
│   ├── styles/
│   │   ├── skillzvilleMain.css    # Shared application stylesheet & navy-to-teal theme
│   │   └── contactForm.css        # Connect / swap request form stylesheet
│   ├── index.html                 # Landing, sign-in, and registration page
│   ├── browse.html                # Public skill directory with search, dropdown, and swap actions
│   ├── dashboard.html             # Logged-in user dashboard and incoming swap management
│   ├── postSkill.html             # Create and edit skill listing form
│   ├── contact.html               # Peer connection and pre-filled swap request form
│   └── tsconfig.json              # TypeScript compiler configuration
├── package.json
├── PROJECT-PLAN.md
└── README.md
```

## REST API Endpoints

Running `npm start` launches both the frontend and REST API on `http://localhost:4200`:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/users` | Retrieve registered users (passwords omitted) |
| `POST` | `/api/users` | Register a new user account with validation |
| `POST` | `/api/auth/login` | Authenticate user credentials |
| `GET` | `/api/skills` | Retrieve all skill listings |
| `POST` | `/api/skills` | Create a new skill listing with validation |
| `PATCH` | `/api/skills/:skillId` | Update an existing skill, swap status (`available`, `pending`, `matched`), or requester metadata |
| `DELETE` | `/api/skills/:skillId` | Delete a skill listing |

## Team Responsibilities

| Member / Role | Responsibility |
| :--- | :--- |
| **Stephanie Otteson** (Lead / Integration & Browse) | Repository architecture (`frontend/` & `backend/`), REST API validation (`server.cjs`), shared models/services, Landing/Auth, Browse Directory, swap workflow integration, and unified UI design system |
| **Sheilamae Dalisayduremdes** (Forms & Connect) | Skill creation/editing form (`postSkill.html` / `postSkillPage.ts`), Connect/Swap request form (`contact.html` / `contactPage.ts` / `contactForm.css`), and form validation |
| **Louise Rennick / Kate Redman** (Dashboard & Scaffold) | Personal dashboard (`dashboard.html` / `dashboardPage.ts`), Browse category dropdown UX feedback, server scaffold, and documentation |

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

   **Application URL:** <http://localhost:4200>

### Demo Login Credentials

Use the **1-Click Team Demo Login** buttons on the landing page or sign in with password `password123`:

* `stephanie.otteson@triosstudent.com`
* `sheilamae.dalisayduremdes@triosstudent.com`
* `louise.rennick@triosstudent.com`

### Stopping the Application

Press `Ctrl + C` in the terminal to stop the Node.js server.

## Data Storage & Scope Note

The application persists user registrations and skill listings directly to `backend/data/skillzvilleSeed.json` through the Node.js REST API, while active login sessions are stored in browser `localStorage`. Authentication and connection messages are simulated for educational demonstration purposes—use fictional accounts and demo passwords only.