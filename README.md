# Gestar+

**Gestar+** is a web platform for **obstetric nursing care** that connects pregnant patients to obstetric nurses. Patients browse the services offered, book appointments from the nurses' real available time slots, follow their medical records and read educational content, while nurses manage their schedules, appointments, follow-up visits, medical records, patients and work reports, and an administrator manages services, categories and nurse registrations.

The system is a monorepo with a **front-end** (Next.js) and a **REST API** (NestJS) on top of PostgreSQL and Prisma, with image storage on **Cloudinary**, automated emails for every step of the appointment cycle and a support chatbot built on **Blip**. It was developed as the **Interdisciplinary Project III** of the Software Engineering program at **PUC Minas**, built for the obstetric nurse **Milena Aparecida** and around her real routine.

---

## 🚧 Project Status

![Status](https://img.shields.io/badge/Status-Complete-2ea44f?style=for-the-badge)
![Functional requirements](https://img.shields.io/badge/Functional_requirements-31-007ec6?style=for-the-badge)
![Tests](https://img.shields.io/badge/Tests-Jest_and_Supertest-2ea44f?style=for-the-badge&logo=jest&logoColor=white)
[![License](https://img.shields.io/badge/Code-MIT-007ec6?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](./LICENSE.md)
[![Docs license](https://img.shields.io/badge/Docs-CC_BY_4.0-007ec6?style=for-the-badge&logo=creativecommons&logoColor=white)](./docs/LICENSE.md)

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-007ec6?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-Images-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-OpenAPI-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Deploy-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-Deploy-46E3B7?style=for-the-badge&logo=render&logoColor=black)
![NeonDB](https://img.shields.io/badge/NeonDB-PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=black)

---

## 📚 Table of Contents

- [Project Status](#-project-status)
- [Table of Contents](#-table-of-contents)
- [Useful Links](#-useful-links)
- [About the Project](#-about-the-project)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
  - [Diagrams](#diagrams)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Variables](#-environment-variables)
    - [Back-end (NestJS)](#back-end-nestjs)
    - [Front-end (Next.js)](#front-end-nextjs)
  - [Installing Dependencies](#-installing-dependencies)
  - [Database](#-database)
  - [Running the Application](#-running-the-application)
- [Deployment](#-deployment)
- [Project Structure](#-project-structure)
- [Tests](#-tests)
- [Code Quality](#-code-quality)
- [Documentation and References](#-documentation-and-references)
- [Authors](#-authors)
  - [Author](#author)
  - [Collaborators](#collaborators)
- [Contributing](#-contributing)
- [Acknowledgements](#-acknowledgements)
- [License](#-license)

---

## 🔗 Useful Links

- **API documentation:** interactive Swagger documentation at [`http://localhost:3000/api/docs`](http://localhost:3000/api/docs) when the API runs outside production.
- **Project documentation:** [documentation directory](./docs/README.md), with the system diagrams and the user interface specifications of all 31 functional requirements.
- **Citation:** [`CITATION.cff`](./CITATION.cff), with the metadata to cite this software.
- **Contributing:** [contribution guide](./CONTRIBUTING.md), with the branching model, commit rules and review process.

---

## 📝 About the Project

Prenatal and postpartum care depends on a close relationship between the pregnant patient and the nurse who follows her, but that relationship is usually scattered across phone calls, messaging apps, paper records and spreadsheets. Booking an appointment means checking the nurse's availability by hand, records are hard to find later, and patients have little access to reliable information between visits.

**Gestar+** brings that whole routine into a single platform: patients find the services and book directly in the nurse's free time slots, nurses keep the schedule, the medical records and the follow-up visits in one place, and both sides receive automatic emails for confirmations, reminders, changes and cancellations. The project was developed for **Milena Aparecida**, an obstetric nurse who follows pregnant patients through prenatal and postpartum care. Her daily work defined the requirements of the platform: the services she offers, how she organizes her schedule, what she records in each appointment and what her patients need between visits. At the same time, it was the product of the **Interdisciplinary Project III** course of the **Software Engineering program at PUC Minas**.

The platform serves three user profiles, each with its own area and set of permissions:

- **Patient:** browses services and nurses, books, edits and cancels appointments, schedules follow-up visits, confirms appointments by email, rates completed appointments, views and downloads her medical record and reads educational content.
- **Nurse:** sets her available hours, associates herself with the services she provides, manages appointments and follow-up visits in a calendar, confirms payments, registers patients who need help to sign up, writes and edits medical records, publishes educational content and follows her monthly report, work metrics and ratings.
- **Administrator:** manages services and their categories and approves, rejects or deactivates nurse registrations.

---

## ✨ Key Features

- **Appointment scheduling from real availability:** the calendar only offers the time slots that fit the nurse's configured hours and the duration of the chosen service, without overlapping other appointments.
- **Calendar with day, week, month and year views:** patients and nurses see their appointments with filters by status (scheduled, confirmed, completed and cancelled), and open the details, edit or cancel from the calendar itself.
- **Follow-up visits:** completed appointments can generate a follow-up visit within 30 days, keeping the same service, nurse and patient as the original appointment.
- **Automated emails:** welcome, password reset, appointment confirmation, reminder 48 hours before the appointment, changes, cancellations, rating requests and the results of nurse registration reviews, all with Handlebars templates.
- **Scheduled jobs:** a reminder job runs every hour and another every 30 minutes marks past appointments as completed.
- **Electronic medical record:** nurses write and edit a complete nursing record (history, psychobiological, social and spiritual needs, vital signs, physical examination, diagnoses, interventions and evolution), with an edit history and **PDF export** for both nurse and patient.
- **Ratings:** patients rate completed appointments from 1 to 5, and nurses follow their ratings in a report.
- **Reports and metrics:** a monthly report of appointments with PDF export, and work metrics with charts of hours worked, appointments and services per period (Recharts).
- **Educational content:** nurses publish articles organized by category, with images and external links, open to any visitor.
- **Nurse registration review:** new nurse accounts stay pending until the administrator approves them, and can later be rejected or deactivated.
- **Patient registration by the nurse:** the nurse can create an account for a patient who needs help, and the patient receives her access information by email.
- **Support chatbot:** a Blip chat widget available across the platform.
- **Authentication and role-based access control:** JWT login (Bearer token, valid for 2 hours), guards per role (patient, nurse and administrator) and resource ownership checks on the API.

---

## 🧰 Tech Stack

### 💻 Front-end ([`client`](./client))

- **[Next.js 16](https://nextjs.org/)** (App Router) + **[React 19](https://react.dev/)**
- **TypeScript**
- **[Tailwind CSS 4](https://tailwindcss.com/)** with **shadcn/ui** and **Radix UI** as the component base
- **TanStack Query**: server state, caching and data fetching
- **Axios**: centralized HTTP client (`src/lib/axios.ts`)
- **React Hook Form** + **Zod**: forms and validation
- **@react-pdf/renderer**: medical record and monthly report PDFs
- **Recharts**: work metrics and ratings charts
- **date-fns** and **react-day-picker**: date handling and selection
- **react-imask**: input masks (CPF, phone number, ZIP code)
- **Framer Motion** and **Embla Carousel**: page transitions and carousels
- **lucide-react**, **react-icons** and **phosphor-react**: icons
- **sonner**: notifications (toasts)
- **ESLint** + **Prettier** (with `prettier-plugin-tailwindcss`): code standards

### 🖥️ Back-end ([`server`](./server))

- **Node.js** + **[NestJS 11](https://nestjs.com/)**
- **TypeScript**
- **[Prisma 6](https://www.prisma.io/)**: ORM and database migrations
- **PostgreSQL 17**: relational database
- **class-validator** + **class-transformer**: request validation
- **@nestjs/jwt** and **bcrypt**: JWT authentication and password hashing
- **@nestjs/schedule**: scheduled jobs (reminders and appointment completion)
- **@nestjs-modules/mailer** + **Nodemailer** + **Handlebars**: transactional emails
- **Cloudinary** + **Multer**: image upload and storage
- **@nestjs/swagger**: interactive API documentation
- **Jest** + **Supertest**: unit and end-to-end tests
- **ESLint** + **Prettier**: code standards

### 🔌 Infrastructure and DevOps

- **Docker Compose**: runs PostgreSQL locally
- **Vercel**: front-end deployment, with security headers defined in `client/vercel.json`
- **Render**: API deployment
- **NeonDB**: managed PostgreSQL in production
- **Cloudinary**: image hosting for profiles, services and educational content
- **Blip**: support chatbot

---

## 🧱 Architecture

Gestar+ is organized as a **monorepo** with two independent projects, `client/` (Next.js) and `server/` (NestJS), which communicate exclusively over HTTP/JSON.

### Back-end: modular architecture

The server follows the **NestJS modular architecture**: each domain is a module with its own controller, service, DTOs and entities, which keeps responsibilities separated and makes maintenance and testing easier:

- **`auth`**: login, logout, password reset, the JWT guard, the role guard and the ownership guard.
- **`users`**: patients, nurses and administrators, including nurse approval and patient registration by the nurse.
- **`appointments`**: scheduling, editing, cancellation, follow-up visits, payment confirmation, public confirmation by email and the scheduled jobs.
- **`schedules`**: the nurses' available hours per day of the week.
- **`services`** and **`categories`**: the services offered and their categories.
- **`medical-records`**: medical records and their edit history.
- **`educational-contents`**: educational articles.
- **`rating`** and **`metrics`**: ratings, monthly reports and work metrics.
- **`mail`**: email sending and Handlebars templates.
- **`upload`**: Cloudinary integration.
- **`prisma`**: the database client shared by every module.
- **`common`** and **`config`**: the global exception filter and the application settings (CORS and validation).

**Key architectural decisions:**

- **Availability computed on the server:** the API derives the free time slots from the nurse's hours, the service duration and the existing appointments, and validates every booking again on creation and editing, so the client can never book an invalid slot.
- **Authorization in layers:** besides the JWT and the user role, an ownership guard checks that patients and nurses can only access their own appointments and records.
- **Scheduled jobs inside the API:** reminders and the automatic completion of past appointments run with `@nestjs/schedule`, without depending on an external queue.
- **Single bootstrap for the app and the tests:** `configureApp` applies the same CORS, validation and error handling in production and in the end-to-end tests.

### Front-end: App Router and route groups

The front-end follows the **Next.js App Router** conventions:

- **`src/app/`**: pages organized in route groups: `(public)` (home, login, sign-up, services, professionals, educational content, appointment confirmation and rating) and `(private)`, split into `(patient)`, `(nurse)`, `(admin)` and `(shared)` areas.
- **`src/components/`**: components reused across contexts, always following the `ComponentName/index.tsx` pattern with named exports (the `ui/` folder keeps the files generated by shadcn/ui).
- **`src/app/**/\_components/`**: components used by a single route, kept next to the page that uses them, with the same `ComponentName/index.tsx` pattern.
- **`src/lib/`**: the single Axios instance (`axios.ts`) and the scheduling and data mapping helpers.
- **`src/contexts/`**, **`src/hooks/`** and **`src/providers/`**: the authentication and profile contexts, custom hooks and the TanStack Query provider.
- **`src/validations/`**: the Zod schemas of the forms.
- **`src/hocs/`** and the **`Protected`** component: client-side route protection by user role.

### Diagrams

The main modeling diagrams are available below and described in the [documentation directory](./docs/README.md).

|                                     Use case diagram                                      |                                    Class diagram                                    |
| :---------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------: |
| <img src="docs/diagrams/use-case-diagram.png" alt="Gestar+ use case diagram" width="400"> | <img src="docs/diagrams/class-diagram.png" alt="Gestar+ class diagram" width="400"> |

---

## 🔧 Getting Started

### Prerequisites

- **Node.js 20 LTS** (or later) and **npm**
- **Docker Desktop** (or Docker Engine + Compose): for the local PostgreSQL
- **Git**
- A **Cloudinary** account (image upload) and an **SMTP** account, such as Gmail with an App Password (emails)

### 🔑 Environment Variables

#### Back-end (NestJS)

Create a `server/.env` file with the variables below:

| Variable                | Default                 | Description                                                                                                        |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`          | -                       | PostgreSQL connection string used by Prisma (for example, `postgresql://user:password@localhost:5432/gestar_mais`) |
| `DB_USER`               | -                       | PostgreSQL user created by `docker-compose.yml`                                                                    |
| `DB_PASSWORD`           | -                       | PostgreSQL password created by `docker-compose.yml`                                                                |
| `DB_NAME`               | -                       | Database name created by `docker-compose.yml`                                                                      |
| `DB_PORT`               | `5432`                  | Host port of the PostgreSQL container                                                                              |
| `JWT_SECRET`            | -                       | Secret key used to sign the JWT tokens (valid for 2 hours)                                                         |
| `PORT`                  | `3000`                  | API port                                                                                                           |
| `NODE_ENV`              | -                       | Environment. In `production`, Swagger is disabled and CORS only accepts `FRONTEND_URL`                             |
| `FRONTEND_URL`          | `http://localhost:5173` | Front-end URL, used by CORS in production and by the links in the emails                                           |
| `CLOUDINARY_CLOUD_NAME` | -                       | Cloudinary account name                                                                                            |
| `CLOUDINARY_API_KEY`    | -                       | Cloudinary API key                                                                                                 |
| `CLOUDINARY_API_SECRET` | -                       | Cloudinary API secret                                                                                              |
| `MAIL_HOST`             | -                       | SMTP host (for example, `smtp.gmail.com`)                                                                          |
| `MAIL_PORT`             | -                       | SMTP port (for example, `587`)                                                                                     |
| `MAIL_USER`             | -                       | SMTP user                                                                                                          |
| `MAIL_PASSWORD`         | -                       | SMTP password (an App Password, in the case of Gmail)                                                              |
| `MAIL_FROM`             | -                       | Sender shown in the emails (for example, `"Gestar+ <no-reply@gestarmais.com>"`)                                    |

#### Front-end (Next.js)

Create a `client/.env` file with the variables below:

| Variable                      | Default | Description                                                     |
| ----------------------------- | ------- | --------------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL`    | -       | Base URL of the back-end API (`http://localhost:3000` locally)  |
| `NEXT_PUBLIC_BLIP_APP_KEY`    | -       | Blip chatbot app key. When empty, the chat widget is not loaded |
| `NEXT_PUBLIC_BLIP_CUSTOM_URL` | -       | Custom URL of the Blip chatbot                                  |

### 📦 Installing Dependencies

**Front-end:**

```bash
cd client
npm install
```

**Back-end:**

```bash
cd server
npm install
```

### 💾 Database

`server/docker-compose.yml` starts the PostgreSQL used in local development, reading `DB_USER`, `DB_PASSWORD`, `DB_NAME` and `DB_PORT` from `server/.env`:

```bash
cd server
docker compose up -d
```

| Service       | Container              | Port                    | Purpose       |
| ------------- | ---------------------- | ----------------------- | ------------- |
| PostgreSQL 17 | `postgres-gestar-mais` | `5432` (host) to `5432` | Main database |

With the container running, apply the migrations and generate the Prisma client:

```bash
npx prisma migrate deploy
npx prisma generate
```

### ⚡ Running the Application

**Terminal 1: back-end (NestJS)**

```bash
cd server
npm run start:dev
```

The API is available at [http://localhost:3000](http://localhost:3000), with interactive documentation at [http://localhost:3000/api/docs](http://localhost:3000/api/docs).

**Terminal 2: front-end (Next.js)**

```bash
cd client
npm run dev
```

The front-end is available at [http://localhost:5173](http://localhost:5173).

---

## 🚀 Deployment

| Layer         | Provider                             | Details                                                                                                                                                                                                                |
| ------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Front-end** | [Vercel](https://vercel.com)         | Next.js build with security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) defined in `client/vercel.json`.                                                                                  |
| **API**       | [Render](https://render.com)         | Node.js web service built from `server/`: `npm run build` generates the Prisma client, compiles the API and copies the email templates, and `npm run start:prod` applies the pending migrations and starts the server. |
| **Database**  | [NeonDB](https://neon.tech)          | Managed PostgreSQL, connected to the API through `DATABASE_URL`.                                                                                                                                                       |
| **Images**    | [Cloudinary](https://cloudinary.com) | Profile, service and educational content images.                                                                                                                                                                       |

All production credentials are set directly in the Render dashboard. There, set `NODE_ENV=production` and `FRONTEND_URL` with the address of the front-end on Vercel, so CORS only accepts requests from it and the links in the emails point to the right place. On Vercel, `NEXT_PUBLIC_API_BASE_URL` points to the API hosted on Render.

---

## 📂 Project Structure

```
.
├── CITATION.cff                   # Metadata to cite this software
├── CONTRIBUTING.md                # Contribution guide (branching, commits, pull requests)
├── LICENSE.md                     # MIT license for the source code
├── docs/                          # Diagrams, user interface specifications and the CC BY 4.0 license
│
├── client/                        # Front-end (Next.js)
│   ├── vercel.json                # Vercel deployment settings (security headers)
│   ├── package.json
│   └── src/
│       ├── app/
│       │   ├── (public)/          # Home, login, sign-up, services, professionals, educational content
│       │   └── (private)/         # (patient), (nurse), (admin) and (shared) areas
│       ├── components/            # Reusable components (ComponentName/index.tsx)
│       ├── contexts/              # Authentication and profile contexts
│       ├── hocs/                  # Higher-order components (route protection)
│       ├── hooks/                 # Custom hooks
│       ├── lib/                   # Axios instance and scheduling helpers
│       ├── providers/             # TanStack Query provider
│       ├── types/ / interfaces/   # Shared TypeScript types
│       ├── utils/                 # Utility functions
│       └── validations/           # Zod schemas of the forms
│
└── server/                        # Back-end (NestJS)
    ├── docker-compose.yml         # PostgreSQL (local environment)
    ├── prisma/
    │   ├── schema.prisma          # Data model
    │   └── migrations/            # Database migrations
    ├── test/                      # End-to-end tests
    └── src/
        ├── main.ts                # API entry point and Swagger setup
        ├── config/                # CORS and validation
        ├── common/                # Global exception filter
        ├── auth/                  # Login, password reset and guards
        ├── users/                 # Patients, nurses and administrators
        ├── appointments/          # Appointments, follow-up visits and scheduled jobs
        ├── schedules/             # Nurses' available hours
        ├── services/              # Services offered
        ├── categories/            # Service and content categories
        ├── medical-records/       # Medical records and edit history
        ├── educational-contents/  # Educational content
        ├── rating/                # Appointment ratings
        ├── metrics/               # Reports and work metrics
        ├── mail/                  # Email sending and Handlebars templates
        ├── upload/                # Cloudinary integration
        ├── prisma/                # Prisma service
        └── testing/               # Test helpers (mocks and fixtures)
```

---

## ✅ Tests

The API has **unit tests** for services, controllers, guards, validators and utilities, and **end-to-end tests** that start the application with the same configuration used in production and exercise the HTTP routes with Supertest:

```bash
cd server
npm run test        # unit tests
npm run test:e2e    # end-to-end tests
npm run test:cov    # coverage report
```

---

## 🧪 Code Quality

- **Back-end:** code standards are enforced by **ESLint** (`typescript-eslint` with type-aware rules) and **Prettier** (4 spaces, single quotes, line length 100):
  ```bash
  cd server
  npm run lint
  npm run format
  ```
- **Front-end:** code standards are enforced by **ESLint** and **Prettier** (with `prettier-plugin-tailwindcss`, which sorts Tailwind classes automatically):
  ```bash
  cd client
  npm run lint
  npm run format
  ```

---

## 🔗 Documentation and References

- **Front-end framework and library:** [Next.js documentation](https://nextjs.org/docs) and [React](https://react.dev/reference/react)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/docs) and [shadcn/ui](https://ui.shadcn.com/)
- **Data fetching and forms:** [TanStack Query](https://tanstack.com/query/latest/docs), [React Hook Form](https://react-hook-form.com/) and [Zod](https://zod.dev/)
- **Back-end framework:** [NestJS documentation](https://docs.nestjs.com/)
- **ORM and migrations:** [Prisma](https://www.prisma.io/docs)
- **Images:** [Cloudinary](https://cloudinary.com/documentation)
- **Deployment:** [Vercel](https://vercel.com/docs), [Render](https://render.com/docs) and [NeonDB](https://neon.tech/docs)
- **Style guide:** [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) and the [contribution guide](./CONTRIBUTING.md)

---

## 👥 Authors

### Author

| 👤 Name              | 🖼️ Photo                                                                                                                         | :octocat: GitHub                                                                                                                                                                               | 💼 LinkedIn                                                                                                                                                                                               | 📤 Gmail                                                                                                                                                                             |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Artur Bomtempo Colen | <div align="center"><img src="https://avatars.githubusercontent.com/u/96635074?v=4" width="70" alt="Artur Bomtempo Colen"></div> | <div align="center"><a href="https://github.com/arturbomtempo-dev"><img src="https://arturbomtempo-dev.github.io/arturbomtempo-cdn/assets/icons/github.png" width="50" alt="GitHub"></a></div> | <div align="center"><a href="https://www.linkedin.com/in/artur-bomtempo/"><img src="https://arturbomtempo-dev.github.io/arturbomtempo-cdn/assets/icons/linkedin.png" width="50" alt="LinkedIn"></a></div> | <div align="center"><a href="mailto:arturbcolen@gmail.com"><img src="https://arturbomtempo-dev.github.io/arturbomtempo-cdn/assets/icons/gmail.png" width="60" alt="Gmail"></a></div> |

### Collaborators

Gestar+ was built as a team project. These are the students who developed it together with the author.

| 👤 Name                          | 🖼️ Photo                                                                                                                                      | :octocat: GitHub                                                                                                                                                                               |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Eduarda Vieira Gonçalves         | <div align="center"><img src="https://avatars.githubusercontent.com/u/159597766?v=4" width="70" alt="Eduarda Vieira Gonçalves"></div>         | <div align="center"><a href="https://github.com/eduardavieira-dev"><img src="https://arturbomtempo-dev.github.io/arturbomtempo-cdn/assets/icons/github.png" width="50" alt="GitHub"></a></div> |
| Eric Gregório Leal               | <div align="center"><img src="https://avatars.githubusercontent.com/u/181984841?v=4" width="70" alt="Eric Gregório Leal"></div>               | <div align="center"><a href="https://github.com/Eric-Leal"><img src="https://arturbomtempo-dev.github.io/arturbomtempo-cdn/assets/icons/github.png" width="50" alt="GitHub"></a></div>         |
| Giuliano Libanio Beghini Percope | <div align="center"><img src="https://avatars.githubusercontent.com/u/112990487?v=4" width="70" alt="Giuliano Libanio Beghini Percope"></div> | <div align="center"><a href="https://github.com/GiulianoLBP"><img src="https://arturbomtempo-dev.github.io/arturbomtempo-cdn/assets/icons/github.png" width="50" alt="GitHub"></a></div>       |
| Laura Campos Pontara Lopes       | <div align="center"><img src="https://avatars.githubusercontent.com/u/179180583?v=4" width="70" alt="Laura Campos Pontara Lopes"></div>       | <div align="center"><a href="https://github.com/LauraPontara"><img src="https://arturbomtempo-dev.github.io/arturbomtempo-cdn/assets/icons/github.png" width="50" alt="GitHub"></a></div>      |

---

## 🤝 Contributing

Contributions are welcome. The short version:

1. Fork the project.
2. Create a branch for your change (`git checkout -b feat/my-feature`).
3. Commit your changes using [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) (`git commit -m 'feat: add my feature'`).
4. Push the branch (`git push origin feat/my-feature`).
5. Open a **Pull Request**.

Before opening it, run `lint`, `format` and `test` in `server` and `lint` and `format` in `client`. Branch naming, commit rules and the review process are described in [`CONTRIBUTING.md`](./CONTRIBUTING.md).

---

## 🙏 Acknowledgements

Gestar+ started as a team project of the Software Engineering course at PUC Minas, designed for the obstetric nurse Milena Aparecida and the pregnant patients she follows. This repository would not exist without the people involved:

- **Milena Aparecida:** for trusting the team with her work, sharing her routine as an obstetric nurse and guiding the requirements of the platform with her real needs and those of her patients.
- **The team:** the [collaborators](#collaborators) who designed, built and tested the project together with the author.
- **Professors Eveline Alonso Veloso and Juliana Amaral Baroni de Carvalho:** for guiding the project throughout the course.
- [**Software Engineering at PUC Minas**](https://www.pucminas.br/): for the academic structure, the interdisciplinary project format and the emphasis on sound engineering practices.
- **Open source communities:** the maintainers of Next.js, NestJS, Prisma and the many libraries that make a project like this possible.

---

## 📄 License

The source code is distributed under the **[MIT License](./LICENSE.md)**. The documentation, diagrams and images in [`docs`](./docs) are licensed under **[CC BY 4.0](./docs/LICENSE.md)**.
