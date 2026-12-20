# Gestar+ Documentation

> **Note:** this documentation was written in Brazilian Portuguese as part of a Software Engineering course. The descriptions in this file are in English for convenience; the linked documents are in Portuguese.

**Gestar+** is a web platform built for obstetric nurses to organize the care of their patients. Patients book appointments for the services offered by each nurse, follow their calendar, confirm and rate appointments and read educational content, while nurses manage their availability, appointments, follow-ups, medical records and work reports. An administrator approves nurse registrations and manages the service catalog. The system is made up of a web application (Next.js) and a REST API (NestJS) backed by a PostgreSQL database.

**Artur Bomtempo Colen**

**Eduarda Vieira Gonçalves**

**Eric Gregório Leal**

**Giuliano Libanio Beghini Percope**

**Laura Campos Pontara Lopes**

---

## Contents

1. [Structure](#structure)
2. [Diagrams](#diagrams)
   1. [Use Case Diagram](#use-case-diagram)
   2. [Class Diagram](#class-diagram)
3. [User Interface Specifications](#user-interface-specifications)
4. [License](#license)

<a name="structure"></a>

## Structure

```text
docs/
├── README.md               This file
├── LICENSE.md              License of the documentation (CC BY 4.0)
├── diagrams/               UML diagrams of the solution
│   ├── use-case-diagram.png
│   └── class-diagram.png
└── user-interfaces/        One specification per functional requirement
    ├── reqNN-<name>.md
    └── images/reqNN/       Wireframes and screenshots of each requirement
```

File and folder names are in English and use `kebab-case`. Each specification keeps the number of its requirement (`req01` to `req31`), and its images live in the folder with the same number.

<a name="diagrams"></a>

## Diagrams

<a name="use-case-diagram"></a>

### Use Case Diagram

[`use-case-diagram.png`](./diagrams/use-case-diagram.png) shows the actors of the platform and their interactions with it:

- **User:** any visitor. Views services, nurse profiles, available schedules and educational content, logs in and recovers the password.
- **Active user:** a logged-in patient or nurse. Changes the date and time of an appointment.
- **Patient:** manages her registration, appointments and follow-ups, confirms attendance, rates appointments, views her own medical record and talks to the nurse through the chat.
- **Nurse:** manages her registration, availability, appointments, follow-ups, medical records, educational content and associated services, registers new patients, confirms payments and generates reports.
- **Admin:** approves or rejects nurse registrations and manages services and categories.

<img src="./diagrams/use-case-diagram.png" alt="Gestar+ use case diagram" width="800">

<a name="class-diagram"></a>

### Class Diagram

[`class-diagram.png`](./diagrams/class-diagram.png) shows the domain classes (user, patient, nurse, appointment, schedule, service, category, educational content, medical record and rating), their attributes, operations and relationships, and the enumerations for modality, appointment status, user status and day of the week.

<img src="./diagrams/class-diagram.png" alt="Gestar+ class diagram" width="800">

<a name="user-interface-specifications"></a>

## User Interface Specifications

Each functional requirement has a specification in [`user-interfaces/`](./user-interfaces). Every screen in a specification is described in the same four sections:

1. **Suggested layout:** wireframe or screenshot of the screen.
2. **Relationships with other interfaces:** where the screen is opened from and where it leads to.
3. **Fields:** name, description, valid values, format, type and constraints of each field.
4. **Commands:** actions available on the screen and their constraints.

| ID    | Requirement                                 | Specification                                                                                        |
| ----- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| REQ01 | Nurse registration and profile management   | [req01-nurse-management.md](./user-interfaces/req01-nurse-management.md)                             |
| REQ02 | Login                                       | [req02-login.md](./user-interfaces/req02-login.md)                                                   |
| REQ03 | Password reset                              | [req03-password-reset.md](./user-interfaces/req03-password-reset.md)                                 |
| REQ04 | Service management by the admin             | [req04-service-management.md](./user-interfaces/req04-service-management.md)                         |
| REQ05 | Appointment management by the patient       | [req05-patient-appointment-management.md](./user-interfaces/req05-patient-appointment-management.md) |
| REQ06 | Patient registration and profile management | [req06-patient-management.md](./user-interfaces/req06-patient-management.md)                         |
| REQ07 | Service listing                             | [req07-service-listing.md](./user-interfaces/req07-service-listing.md)                               |
| REQ08 | Nurse schedule view                         | [req08-nurse-schedule-view.md](./user-interfaces/req08-nurse-schedule-view.md)                       |
| REQ09 | Nurse availability settings                 | [req09-nurse-availability-settings.md](./user-interfaces/req09-nurse-availability-settings.md)       |
| REQ10 | Appointment confirmation by the patient     | [req10-appointment-confirmation.md](./user-interfaces/req10-appointment-confirmation.md)             |
| REQ11 | Appointment rating                          | [req11-appointment-rating.md](./user-interfaces/req11-appointment-rating.md)                         |
| REQ12 | Support chatbot                             | [req12-support-chatbot.md](./user-interfaces/req12-support-chatbot.md)                               |
| REQ13 | Follow-up management by the nurse           | [req13-nurse-follow-up-management.md](./user-interfaces/req13-nurse-follow-up-management.md)         |
| REQ14 | Medical record management by the nurse      | [req14-medical-record-management.md](./user-interfaces/req14-medical-record-management.md)           |
| REQ15 | Educational content management              | [req15-educational-content-management.md](./user-interfaces/req15-educational-content-management.md) |
| REQ16 | Appointment update by the nurse             | [req16-nurse-appointment-update.md](./user-interfaces/req16-nurse-appointment-update.md)             |
| REQ17 | Appointment cancellation by the nurse       | [req17-nurse-appointment-cancellation.md](./user-interfaces/req17-nurse-appointment-cancellation.md) |
| REQ18 | Nurse calendar view                         | [req18-nurse-calendar-view.md](./user-interfaces/req18-nurse-calendar-view.md)                       |
| REQ19 | Medical record view by the patient          | [req19-patient-medical-record-view.md](./user-interfaces/req19-patient-medical-record-view.md)       |
| REQ20 | Nurse profile view by the patient           | [req20-nurse-profile-view.md](./user-interfaces/req20-nurse-profile-view.md)                         |
| REQ21 | Monthly appointments report                 | [req21-monthly-appointments-report.md](./user-interfaces/req21-monthly-appointments-report.md)       |
| REQ22 | Nurse work metrics report                   | [req22-nurse-work-metrics-report.md](./user-interfaces/req22-nurse-work-metrics-report.md)           |
| REQ23 | Nurse ratings report                        | [req23-nurse-ratings-report.md](./user-interfaces/req23-nurse-ratings-report.md)                     |
| REQ24 | Nurse registration approval by the admin    | [req24-nurse-registration-approval.md](./user-interfaces/req24-nurse-registration-approval.md)       |
| REQ25 | Patient registration by the nurse           | [req25-patient-registration-by-nurse.md](./user-interfaces/req25-patient-registration-by-nurse.md)   |
| REQ26 | Payment confirmation                        | [req26-payment-confirmation.md](./user-interfaces/req26-payment-confirmation.md)                     |
| REQ27 | Category management by the admin            | [req27-category-management.md](./user-interfaces/req27-category-management.md)                       |
| REQ28 | Service association by the nurse            | [req28-nurse-service-association.md](./user-interfaces/req28-nurse-service-association.md)           |
| REQ29 | Appointment update                          | [req29-appointment-update.md](./user-interfaces/req29-appointment-update.md)                         |
| REQ30 | Educational content view                    | [req30-educational-content-view.md](./user-interfaces/req30-educational-content-view.md)             |
| REQ31 | Follow-up management by the patient         | [req31-patient-follow-up-management.md](./user-interfaces/req31-patient-follow-up-management.md)     |

<a name="license"></a>

## License

Copyright (c) 2025 Artur Bomtempo Colen, Eduarda Vieira Gonçalves, Eric Gregório Leal, Giuliano Libanio Beghini Percope and Laura Campos Pontara Lopes.

The documentation, diagrams and images in this directory are licensed under the [Creative Commons Attribution 4.0 International License (CC BY 4.0)](LICENSE.md). The source code of the project is licensed under the [MIT License](../LICENSE.md).
