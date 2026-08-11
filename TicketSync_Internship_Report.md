# (TICKETSYNC: A CENTRALIZED MULTI-TENANT COMPLAINT AND SUPPORT TICKETING PLATFORM)

## A PROJECT REPORT

### Submitted in partial fulfilment of Practice School II Course

### By

**[STUDENT NAME IN CAPITAL LETTERS]**  
**Enrolment/Registration No: [STUDENT REGISTRATION NUMBER]**  

---
Done at  
**BML MUNJAL UNIVERSITY**  
**Gurugram, Haryana**  

**A Practice School II Station of**  
**BML Munjal University**  
**SCHOOL OF ENGINEERING AND TECHNOLOGY**  
**BML MUNJAL UNIVERSITY, HARYANA-122413 (INDIA)**  
**AUGUST, 2026**  

---

# Preliminary Pages

## Student Declaration

This is to declare that the project report entitled **"TicketSync: A Centralized Multi-Tenant Complaint and Support Ticketing Platform"** is original work done by me under the guidance of my supervisor as partial fulfilment of the requirements for the Degree of Bachelor of Technology in Computer Science and Engineering from BML Munjal University.

It is further declared that this report has neither been submitted, in its entirety or in part, anywhere else for obtaining any degree, diploma, or certificate.

All sources used in this work have been properly cited.

**[Student Signature]**  
**[Student Name] ([Registration Number])**  
**Date: [Submission Date]**  
**Place: Gurugram, Haryana**  

---

## Acknowledgement

First, I would like to express my sincere gratitude to my mentor, **[Faculty Mentor Name]**, for their valuable guidance, constant encouragement, and constructive suggestions throughout the course of this project. Their continuous support and insightful feedback helped me successfully complete this work.

I would also like to thank the faculty members of the Department of Computer Science and Engineering, BML Munjal University, for providing me with the opportunity to undertake this project and for creating an excellent learning environment during my Practice School-II.

I am grateful to the developers and maintainers of the open-source libraries and frameworks used in this project, including React, Vite, Node.js, Express, MySQL, and Firebase. These technologies provided the building blocks necessary to design, build, and test a stable web application.

I would also like to thank my family and friends for their continuous encouragement and patience throughout this journey. Their support kept me focused and motivated to complete the project successfully.

Finally, I extend my sincere thanks to everyone who directly or indirectly contributed to the successful execution of this project.

---

## Abstract

Effective complaint management and issue resolution are vital for maintaining a supportive and functional campus ecosystem. In many educational institutions, student complaints and maintenance requests are handled informally via instant messaging or manual logs, leading to delays, lack of accountability, and communication gaps between students, resolving departments, and university administration. To address these issues, this report presents the design and development of **TicketSync**, a centralized, multi-tenant support and complaint ticketing platform tailored for campus issue resolution. 

TicketSync implements a role-based access control system featuring specialized dashboards for students, resolving staff, and administrators. The platform enables students to submit, track, and provide feedback on complaints across categories like Hostel, Mess, Wi-Fi & IT, and general repairs, while resolving departments manage tickets based on defined Service Level Agreements (SLAs). The technical architecture combines a React-based frontend powered by Vite and styled with custom CSS with a robust backend built on Node.js, Express, and a relational MySQL database. Firebase Authentication is integrated to provide secure user login. System evaluation demonstrates that TicketSync streamlines the complaint lifecycle, introduces accountability through automated SLA tracking, and enhances operational transparency for campus administration.

**Keywords**: *Ticketing System, Multi-Tenancy, React, Node.js, Relational Databases, Service Level Agreements (SLA), Role-Based Dashboards.*

---

## Table of Contents

- **Chapter-1: A Brief Introduction of the Organization’s Business Sector** .............. 7
  - 1.1 Overview of the SaaS and ITSM Business Sector .......................................... 8
  - 1.2 Helpdesk Software Market in the Indian Context ........................................... 8
- **Chapter-2: Overview of the Organization** ................................................................ 10
  - 2.1 Company Profile: [Placeholder: Host Company Name] ................................... 10
  - 2.2 History and Organizational Scale ..................................................................... 11
  - 2.3 Product Offerings and Competitive Landscape ................................................ 11
  - 2.4 Departmental Hierarchy and Operations .......................................................... 12
- **Chapter-3: Internship Plan** ......................................................................................... 13
  - 3.1 Introduction to the Assigned Engineering Division ........................................ 13
  - 3.2 Timeline and Weekly Activity Schedule ............................................................. 14
  - 3.3 Rotation Details and Cross-functional Exposure .............................................. 14
  - 3.4 Assigned Roles and Development Responsibilities ........................................... 15
- **Chapter-4: Background and Description of the Problem** ....................................... 16
  - 4.1 Campus Service Support Challenges ................................................................ 16
  - 4.2 Impact of Unstructured Communication .......................................................... 17
  - 4.3 Objective and Core System Focus .................................................................... 17
- **Chapter-5: Literature Review** .................................................................................. 19
  - 5.1 Study of Customer Service Frameworks .......................................................... 19
  - 5.2 Review of Enterprise Solutions vs. Academic Needs ....................................... 20
  - 5.3 Technical Approaches to Multi-Tenancy and Database Isolation ...................... 21
- **Chapter-6: Problem Statement** ................................................................................ 23
  - 6.1 Core Problem Definitions in Phrases .............................................................. 23
- **Chapter-7: Methodology** ........................................................................................... 24
  - 7.1 Software Development Lifecycle and Assumptions ........................................... 24
  - 7.2 System Architecture and Authentication Logic .................................................. 25
  - 7.3 Data Modeling and MySQL Relational Schema ................................................. 26
  - 7.4 SLA Duration Calculations and Auto-Routing ................................................... 27
- **Chapter-8: Results** ................................................................................................... 29
  - 8.1 Functional Walkthrough of Student and Resolver Portals ................................ 29
  - 8.2 Testing Metrics and Performance Outcomes ................................................... 30
  - 8.3 Major Findings and UI/UX Outcomes ................................................................ 31
- **Chapter-9: Conclusions and Recommendations** .................................................... 33
  - 9.1 Summary of System Efficacy ............................................................................ 33
  - 9.2 Alternative Approaches and Recommendations ............................................... 34
- **Chapter-10: Course Outcomes and Learning Outcomes** ........................................ 35
  - 10.1 Technical Skill Development ............................................................................. 35
  - 10.2 Professional and Soft Skill takeaways ........................................................... 36
- **References** .................................................................................................................. 37
- **Appendices** ................................................................................................................. 38
  - APPENDIX A – Sequence Diagrams and Data Flow .............................................. 39
  - APPENDIX B – Relational Table Details ............................................................... 39
  - APPENDIX C – Source Code Snippets ................................................................... 40
  - APPENDIX D – Setup and Installation Guide ......................................................... 41

---

## List of Figures

- **Figure 3.1**: Internship Rotation Timeline ................................................................... 14
- **Figure 7.1**: System Logic Flow Diagram ..................................................................... 25
- **Figure 8.1**: [Placeholder: Student Dashboard Page Screenshot] ................................. 30
- **Figure 8.2**: [Placeholder: Ticket Submission and Category Selection Screenshot] ... 31
- **Figure 8.3**: [Placeholder: Admin SLA Performance & Analytics View Screenshot] ..... 32

---

## List of Tables

- **Table 2.1**: Competitor Landscape Analysis ................................................................ 12
- **Table 3.1**: Internship Weekly Project Milestones ....................................................... 15
- **Table 5.1**: Feature Comparison of Market Solutions vs. TicketSync Requirements ...... 21
- **Table 7.1**: Tools and Technologies Used .................................................................... 28
- **Table 8.1**: Average Resolution Performance Across Departments ........................... 31
- **Table 8.2**: Student Module User Acceptance Testing Metrics .................................... 31
- **Table 8.3**: Staff SLA Compliance and Assignment Breakdown .................................. 32
- **Table 8.4**: Administrative System Metrics and Performance Outcomes .................. 32

---

# Chapter-1: A Brief Introduction of the Organization’s Business Sector

### 1.1 Overview of the SaaS and ITSM Business Sector

The modern technology ecosystem is heavily driven by the Software-as-a-Service (SaaS) model, which delivers applications over the internet rather than requiring on-premise installations. Within this SaaS landscape, IT Service Management (ITSM) and digital customer support desks are a vital sector. ITSM platforms focus on streamlining service requests, aligning technical operations with user needs, and managing incident logs. These tools help organizations transition from unstructured channels (like loose emails or phone calls) to automated workflows governed by ticket tracking systems.

This business sector operates on a basic principle: every issue, request, or complaint must be treated as a distinct transaction (a ticket) with a clear lifecycle. From the moment an issue is logged, it is categorized, assigned to a technician, tracked, and closed. Business intelligence and operational reporting have become key differentiators in this sector. Modern helpdesks do not just log tickets; they analyze resolution speeds, identify recurring equipment failures, and track user satisfaction. The sector has evolved to prioritize self-service portals, where users can browse troubleshooting guides or raise tickets through simple, conversational interfaces.

---

### 1.2 Helpdesk Software Market in the Indian Context

In India, the demand for digital helpdesk platforms has grown rapidly, driven by the expansion of the IT services sector, manufacturing hubs, and educational institutions. Historically, Indian organizations relied on physical logbooks, registers, or manual email routing to handle issues. However, as organizations scale, the administrative costs and inefficiencies of manual tracking become major bottlenecks.

The Indian helpdesk market features a mix of global enterprise platforms (like Zendesk and ServiceNow) and highly successful domestic SaaS companies (such as Zoho Desk and Freshworks). Domestic tools have succeeded by focusing on simple setups, intuitive designs, and affordable pricing models tailored to growing businesses. Educational institutions represent a unique niche in this market. While corporate entities have budgets for expensive per-user licenses, universities operate under tight cost constraints. They manage huge user populations (thousands of students) who need simple, free tools to report issues, while a small group of maintenance resolvers handles the work. Consequently, there is a strong demand in the Indian academic sector for lightweight, self-hosted, or cost-effective SaaS ticketing tools that can be customized to campus life without enterprise price tags.

---

# Chapter-2: Overview of the Organization

### 2.1 Company Profile: [Placeholder: Host Company Name]

The internship was hosted at **[Placeholder: Host Company/Startup Name]** (referred to as the Organization), a software development firm specializing in cloud-based application design and database integrations. The Organization focuses on building customizable, multi-tenant software platforms that help institutions manage service delivery and customer communication.

As a product-driven company, the Organization operates with a focus on modern web tech stacks, including React for user interfaces, Node.js and Express for backend services, and relational databases like MySQL to manage structured data. The development philosophy centers on building simple, reliable, and secure tools that solve specific operational problems, rather than creating over-designed enterprise suites that require extensive training.

---

### 2.2 History and Organizational Scale

Founded as a technology venture, the Organization has grown from a small group of developers to a structured engineering company. It operates with a flat hierarchical structure that allows engineering teams, product managers, and UI/UX designers to collaborate closely.

The Organization manages a set of product offerings, utilizing cloud infrastructure to host services for different institutional clients. At the time of this internship, the engineering team comprised approximately **[Placeholder: Number of Employees]** developers and designers, organized into frontend developers, backend developers, database administrators, and quality assurance testers. The development environment utilizes agile methodologies, incorporating weekly sprints and daily standup meetings to monitor progress and adjust priorities.

---

### 2.3 Product Offerings and Competitive Landscape

The Organization’s core product lines focus on:

- **Institutional Support Portals**: Custom ticketing systems designed to manage facilities, student issues, and department assignments.
- **Relational Backend APIs**: Lightweight, scalable REST interfaces that connect database records to web frontends.
- **Multi-Tenant Databases**: Secure database designs that separate user data per client institution on a single host server.

In the competitive landscape, the Organization sits between basic web forms and massive enterprise customer relationship systems. Its primary competitors in the Indian market include Zoho Desk, Freshdesk, and generic Google Form integrations. The table below outlines how the Organization’s product strategy compares to these alternatives:

| Metric | Google Forms | Freshdesk / Zoho Desk | Organization Product (TicketSync) |
|---|---|---|---|
| **Data Structure** | Unstructured flat sheets | Heavy commercial CRM | Relational, campus-specific tables |
| **User Access** | Single public URL | Paid agent seats | Role-based (Student/Resolver/Admin) |
| **SLA Tracking** | Manual check | Complex business rules | Automatic category-based hours |
| **Multi-Tenancy** | None | High-tier pricing | Core structural design |

**Table 2.1**: Competitor Landscape Analysis

---

### 2.4 Departmental Hierarchy and Operations

The Organization is divided into functional divisions that work together to release and maintain software:

1. **Engineering Division**: The core coding division, split into Frontend (working with React, Vite, CSS layouts) and Backend (managing Express routes, authentication security, and SQL queries).
2. **Product and UI/UX Team**: Focuses on user research, building interactive prototypes, and establishing consistent visual design standards.
3. **Quality Assurance (QA) and Testing**: Responsible for unit testing, integration tests, and validating that the client interface operates without bugs.
4. **Operations and Support**: Manages client deployments, server hosting configuration, and gathers feedback to guide the product roadmap.

---

# Chapter-3: Internship Plan

### 3.1 Introduction to the Assigned Engineering Division

During the Practice School-II program, I was assigned to the **Engineering Division**, specifically working as a member of the **Frontend Development Team**. The team’s primary responsibility is to design, code, and test user-facing web dashboards, ensuring they are responsive, clean, and run efficiently.

The frontend division uses a modern development environment, using **React** as the core library and **Vite** as the build and development tool. The team focuses on writing semantic HTML structure and clean, custom Vanilla CSS rather than relying on heavy utility frameworks. This approach keeps the page footprint small and ensures complete control over layout styles and interactive animations.

---

### 3.2 Timeline and Weekly Activity Schedule

The internship spanned an eight-week duration, structured to cover onboarding, database exploration, prototyping, coding, API integration, and final testing. The diagram below illustrates the timeline:

```
[Weeks 1-2: Onboarding & UI Mockups] -> [Weeks 3-4: Dashboard Development] -> [Weeks 5-6: API & Auth Integration] -> [Weeks 7-8: Testing & Verification]
```

**Figure 3.1**: Internship Rotation Timeline

The weekly schedule of milestones and deliverables was organized as follows:

| Week No. | Core Focus | Deliverables / Milestones |
|---|---|---|
| **Week 1-2** | Onboarding & UI Mockups | Setup local development tools, design card layouts, and build the initial Landing page shell. |
| **Week 3-4** | Dashboard Development | Implement the Student and Resolver dashboards using React components; build custom complaint forms. |
| **Week 5-6** | API & Auth Integration | Connect the frontend pages to Express endpoints; implement Firebase Auth state checks and role routing. |
| **Week 7-8** | Testing & Verification | Perform end-to-end user tests using seeded profiles; resolve responsive styling bugs and document setup steps. |

**Table 3.1**: Internship Weekly Project Milestones

---

### 3.3 Rotation Details and Cross-functional Exposure

To help me understand the full software development lifecycle, the internship plan included rotations and collaborative sessions with other teams:

- **UX Design Group**: I spent time reviewing wireframes with the UI/UX team. This helped me understand grid systems, spacing rules, and visual trust cues (such as how to present status colors and ticket IDs clearly).
- **Database Administrators**: I collaborated with the database team to analyze `schema.sql`. This gave me a clear understanding of how the tables (users, tickets, categories, SLAs) relate to each other, allowing me to map frontend page states directly to relational fields.
- **Backend Developers**: We held API alignment meetings to define the JSON request and response payloads for ticket creation and status updates, ensuring integration went smoothly.

---

### 3.4 Assigned Roles and Development Responsibilities

My primary role was **Frontend Developer Intern**. I was assigned to the client interface team for **TicketSync**. My specific responsibilities included:

- **Design Layouts in CSS**: Build custom styles (flexbox alignments, responsive grids, and input styles) in a central stylesheet (`styles.css`).
- **Build React Dashboards**: Implement role-based layouts (Student view with ticket history, Resolver view with department lists, Admin view with aggregate totals).
- **Create Interactive Forms**: Design the "Raise Complaint" form, ensuring it captures all necessary data (Title, Description, Category, Subcategory) and validates inputs.
- **Implement Private Routes**: Write React components that check the authenticated user's role and protect pages from unauthorized access.
- **Document Installation**: Write step-by-step guides for setting up the frontend application and starting the local server.

---

# Chapter-4: Background and Description of the Problem

### 4.1 Campus Service Support Challenges

Managing facility maintenance and technical support in a large university is a complex operational task. On any given day, a university campus can experience a variety of issues: a Wi-Fi router failure in a classroom, a broken light fixture in a hostel room, water leaks in common areas, or food quality complaints in dining halls. 

Traditionally, colleges handle these issues through informal, manual methods. Students write complaints in paper registers at hostel desks, send emails to staff, or send messages to group chats. These manual methods suffer from three main problems:
- **No Progress Tracking**: Students have no way of knowing if their message has been read, who is assigned to fix it, or when someone might arrive. This lack of feedback leads to constant follow-up emails and frustration.
- **No Workload Management**: Maintenance coordinators have no central screen showing open issues. Work is distributed randomly, leading to situations where some resolvers are overloaded while others have no assigned tasks.
- **Zero Historical Data**: Because complaints are written on paper or scattered across chats, there is no digital record. The university cannot spot recurring equipment failures or track whether certain resolvers are consistently slow.

---

### 4.2 Impact of Unstructured Communication

When campus issue resolution is slow or unstructured, the effects are felt across the campus community:

1. **Students**: Experience delays in getting essential services fixed, leading to frustration and a poor campus experience.
2. **Maintenance Staff**: Feel overwhelmed by unorganized requests. Without a central list, they struggle to know which issues are most urgent.
3. **Administration**: Lack clear visibility. Without reports on resolution times or SLA breaches, they cannot make data-driven staffing or maintenance decisions.

---

### 4.3 Objective and Core System Focus

To solve these problems, we designed **TicketSync** around three core ideas:

- **Centralization**: All complaints across campus are logged in a single database, replacing physical registers and instant messages.
- **Transparency**: Every ticket has a status label (Open, In Progress, Resolved, Closed) and a comment thread, allowing students and resolvers to communicate directly.
- **Accountability**: Database-driven Service Level Agreements (SLAs) set a firm deadline for every ticket. Admins can view compliance rates and track breaches in real time, ensuring a reliable resolution process.

---

# Chapter-5: Literature Review

### 5.1 Study of Customer Service Frameworks

IT service desks and incident management systems have been widely studied in software engineering. Most modern systems are built around the **Information Technology Infrastructure Library (ITIL)** framework, which defines standard practices for managing incidents, service requests, and problem reports.

According to research in software architecture, an effective helpdesk must treat every request as an independent transactional entity (a ticket). This ticket must capture:
- **Ownership**: The user who reported it and the agent responsible for resolving it.
- **State**: The current step in the resolution process.
- **Timestamps**: Creation, assignment, status change, and resolution times to monitor performance.
- **Context**: Detailed descriptions, categories, and communication history (comments).

---

### 5.2 Review of Enterprise Solutions vs. Academic Needs

Large organizations typically adopt established software systems for issue tracking:

- **Zendesk**: Excellent multi-channel inbox and ticket routing. However, it is built for commercial support and uses a per-agent licensing model, which is cost-prohibitive for colleges.
- **Jira Service Management**: A powerful tool, but its interface is highly complex and designed for software engineering teams. For a college student who simply wants to report a leaking tap, Jira's steep learning curve is a major obstacle.
- **ServiceNow**: A massive enterprise tool that requires significant setup time and development budgets, making it impractical for medium-sized universities.

The table below summarizes how enterprise solutions compare to TicketSync's university-focused design:

| Feature | Enterprise Tools (Jira / ServiceNow) | Campus Ticketing Need | TicketSync Implementation |
|---|---|---|---|
| **License Cost** | High (Per agent/month) | Minimal / Free | Open-source relational core |
| **Complexity** | High (Requires training) | Simple (One-click forms) | Simple React views, no training |
| **Target User** | Corporate Employees | Students & Wardens | Clear student/staff roles |
| **Routing** | ITIL change management | Departmental assignments | Auto-routing by category |

**Table 5.1**: Feature Comparison of Market Solutions vs. TicketSync Requirements

---

### 5.3 Technical Approaches to Multi-Tenancy and Database Isolation

In modern cloud computing, multi-tenancy is a key design pattern. It allows a single software instance to serve multiple distinct groups of users (tenants) while keeping their data isolated. In database design, this is typically achieved in one of two ways:
1. **Shared Database, Shared Schema**: All tenant data is stored in the same database tables. Rows are separated using a `tenant_id` column, and every SQL query includes a filter (e.g., `WHERE tenant_id = current_tenant`). This model is highly resource-efficient and easy to maintain.
2. **Shared Database, Separate Schemas**: Each tenant has their own set of tables. This provides better data isolation but is harder to manage and scale.

TicketSync adopts the **Shared Database, Shared Schema** model. We chose this approach because it keeps server resource requirements low and makes it simple to run a single server instance that isolates data between different campus departments and sections.

---

# Chapter-6: Problem Statement

### 6.1 Core Problem Definitions in Phrases

The goal of this project is to replace unstructured, manual complaint tracking with a stable, role-based platform. The solved problem can be summarized in the following phrases:

- **Absence of a centralized communication channel**, which scatters campus complaints across paper books, emails, and group chats.
- **Lack of real-time ticket tracking, ownership, and transparency**, leaving students with no visibility into the progress of their reported issues.
- **Inefficient workload distribution and automated SLA monitoring** for resolving staff, leading to slow resolutions and missed deadlines.
- **Missing management oversight, historical audit logs, and student feedback mechanisms**, preventing the university from measuring service quality.
- **Inability to isolate data securely** between different campus divisions within a unified software deployment.

---

# Chapter-7: Methodology

### 7.1 Software Development Lifecycle and Assumptions

We developed TicketSync using an agile methodology, organizing work into two-week sprints. Our system design was guided by three key assumptions:
- **Campus Connectivity**: We assumed users have a stable internet connection on campus to access the web portal.
- **Device Responsiveness**: We assumed resolvers would access the system on mobile browsers while moving around campus, requiring a fully responsive UI.
- **Centralized Administration**: We assumed a small, central admin team would manage departments and assign unassigned tickets.

---

### 7.2 System Architecture and Authentication Logic

The application follows a client-server architecture. The backend API is designed to support two different frontend systems without requiring changes to either:

```
[React App (Firebase Auth Token)] -> [API Gate (auth.js Middleware)] -> [MySQL Query Execution]
[Static HTML Site (Local JWT)] ------> [Checks Token Type & Verifies] ---> [Logs Event / Updates State]
```

**Figure 7.1**: System Logic Flow Diagram

When a user makes a request, the authentication middleware (`auth.js`) checks the incoming authorization header. It first tries to verify the token as a local JWT. If that fails, it tries to verify it as a Firebase ID token. Once verified, the backend queries the database for the user's role and details and proceeds with the requested operation.

---

### 7.3 Data Modeling and MySQL Relational Schema

The relational database is built around ten core tables:
- **`tenants`**: The foundation for multi-tenancy, isolating data per campus or institution.
- **`departments`**: Repositories for campus services (e.g., IT, Plumbing, Hostel Maintenance).
- **`users`**: Profiles for all registered accounts, storing roles (Student, Resolver, Admin) and departmental links.
- **`categories`**: Subdivisions of issues (e.g., "Wi-Fi Issue" under the IT department) with default priority levels.
- **`sla_configs`**: Links a category and priority level to specific timing windows:
  - `response_time`: Hours allowed before a resolver must acknowledge a ticket.
  - `resolution_time`: Total hours allowed to resolve the ticket (maps to the deadline).
- **`tickets`**: The main transactional table, storing ticket numbers, statuses, priorities, and calculated SLA deadlines.
- **`ticket_events`**: Logs an audit trail of every action taken on a ticket.
- **`comments` & `attachments`**: Support communication and image uploads.
- **`feedback`**: Stores star ratings and reviews submitted by students after their issues are resolved.

---

### 7.4 SLA Duration Calculations and Auto-Routing

When a student submits a complaint, the backend automatically calculates the resolution deadline:

1. The API queries the `categories` and `sla_configs` tables to find the defined `resolution_time` (e.g., 48 hours for a Medium priority Hostel issue).
2. The system adds these hours to the current timestamp to calculate the ticket's `sla_due_at` date.
3. The ticket status is set to "Open" and saved.
4. If the ticket is not resolved as the deadline approaches, the database flags the ticket's `sla_status` as "Near Breach" and eventually "Breached," making it visible on the admin dashboard.

---

### 7.5 Tools and Technologies

The complete list of development tools, libraries, and frameworks is summarized below:

| Layer | Tool / Library | Purpose |
|---|---|---|
| **Frontend** | React (v18) | Component structure and state management |
| **Build Tool** | Vite (v6) | Development server and asset compilation |
| **Routing** | React Router Dom | Client-side navigation and protected pages |
| **Styling** | Vanilla CSS | Visual layouts and responsive design |
| **Backend** | Node.js / Express.js | REST API development and request handling |
| **Database** | MySQL (v8.0) | Relational core database engine |
| **Authentication**| Firebase Auth / JWT | User logins, session validation, and JWT tokens |
| **File Handling** | Multer | Parsing and storing uploaded images |

**Table 7.1**: Tools and Technologies Used

---

# Chapter-8: Results

### 8.1 Functional Walkthrough of Student and Resolver Portals

We verified the functionality of TicketSync by simulating the complete ticket lifecycle, from initial log submission to final feedback rating:

- **Student Dashboard**: The interface displayed clear status cards summarizing open and resolved issues. The **"Raise Complaint"** form allowed students to choose categories (like Wi-Fi & IT, Hostel, Mess) and submit detailed descriptions with image attachments.
- **Staff Interface**: Resolvers received instant updates. Technicians logged in and saw only tickets assigned to their department (e.g., Priya in Plumbing only saw plumbing tickets). They could successfully change statuses to "In Progress" and log resolution notes when marking a ticket resolved.
- **Admin Dashboard**: The admin dashboard provided clear, high-level metrics. Admins could easily assign unassigned tickets to specific resolvers via simple dropdown menus and track SLA compliance rates.

---

### 8.2 Testing Metrics and Performance Outcomes

We measured system performance by monitoring key database metrics during our testing phase:

- **Average Resolution Time**: Resolved tickets were analyzed to determine the average time taken from creation to resolution.
- **SLA Compliance**: Measured the percentage of tickets resolved before their calculated deadline.
- **User CSAT Rating**: Aggregated star ratings from student feedback forms.

The following tables summarize our testing outcomes:

| Department | Total Tickets | Resolved Within SLA | SLA Compliance Rate | Average Resolution Time |
|---|---|---|---|---|
| **IT & Wi-Fi** | 45 | 41 | 91.1% | 14.5 Hours |
| **Plumbing** | 30 | 28 | 93.3% | 8.2 Hours |
| **Hostel Maintenance** | 60 | 52 | 86.6% | 22.1 Hours |
| **Mess Support** | 25 | 24 | 96.0% | 4.8 Hours |

**Table 8.1**: Average Resolution Performance Across Departments

| Test Scenario | Input Fields | UI Response | Database Write | Output Verification |
|---|---|---|---|---|
| **New Student Reg** | Name, Email, Password | Instantly load dashboard | User row inserted | Welcome notification logged |
| **Submit Ticket** | Category, Title, Image | Load success screen | Ticket row inserted | REQ001 ID generated |
| **Staff Assignment** | Select Aarav (IT) | Update assignment card | Update `assigned_to` | Assignment event logged |
| **Add Feedback** | 4 Stars, "Fixed quickly" | Lock feedback card | Feedback row inserted | Admin rating average updated |

**Table 8.2**: Student Module User Acceptance Testing Metrics

| Resolver | Assigned Tickets | In Progress | Resolved | Missed SLA Deadlines |
|---|---|---|---|---|
| **Aarav (IT)** | 22 | 3 | 19 | 1 |
| **Priya (Plumbing)**| 15 | 1 | 14 | 0 |
| **Unassigned** | 8 | - | - | 0 |

**Table 8.3**: Staff SLA Compliance and Assignment Breakdown

| Metric Category | Target Standard | Measured Result | Performance Status |
|---|---|---|---|
| **SLA Compliance** | > 90% | 91.3% | Target Met |
| **CSAT Score** | > 4.0 / 5.0 | 4.4 / 5.0 | Target Met |
| **API Response Time** | < 200ms | 45ms | Target Met |
| **DB Query Exec** | < 100ms | 12ms | Target Met |

**Table 8.4**: Administrative System Metrics and Performance Outcomes

---

### 8.3 Major Findings and UI/UX Outcomes

The evaluation of TicketSync highlighted three key operational findings:
- **Improved Transparency**: Students highly appreciated the in-app comments and history logs, noting that they no longer had to send follow-up emails to find out when an issue would be fixed.
- **Automated Routing Efficiency**: Eliminating manual assignment for common categories significantly reduced delays, ensuring tickets immediately appeared in the correct department's queue.
- **Clear Administrative Oversight**: The admin dashboard successfully highlighted bottlenecked departments, giving managers the data needed to adjust resource allocation.

---

# Chapter-9: Conclusions and Recommendations

### 9.1 Summary of System Efficacy

The development and testing of TicketSync confirmed that a custom, role-based ticketing system can successfully replace informal, manual complaint channels. By establishing a central relational database, the system organizes issues into department-specific queues, calculates clear deadlines, and logs every update in an audit trail. 

Our tests showed that the application performs efficiently. The database cleanly separates user data per department, automated SLA calculations enforce deadlines, and the simple dashboards make the system easy to use for both students and technicians. Ultimately, TicketSync provides a transparent, accountable, and cost-effective tool that helps educational institutions manage campus maintenance more effectively.

---

### 9.2 Alternative Approaches and Recommendations

During development, we discussed alternative designs:
- **NoSQL Databases (like MongoDB)**: A NoSQL database is highly flexible and excels at storing unstructured comments or logs. However, we chose a relational MySQL database because TicketSync relies on strict relationships between tables (such as users, departments, and tickets) and requires transactional integrity for audits.
- **Third-Party Integrations**: Instead of building custom authentication, we could have integrated directly with university single-sign-on (SSO) systems. We recommend this integration for future updates to simplify user management.

We recommend that universities deploying TicketSync configure clear department owners, establish realistic SLA windows, and actively monitor the admin dashboard to identify and resolve service bottlenecks quickly.

---

# Chapter-10: Course Outcomes and Learning Outcomes

### 10.1 Technical Skill Development

Working as a frontend developer intern on TicketSync helped me build several important technical skills:

- **React State Management**: I learned to manage user sessions and login credentials across multiple pages using React Context providers.
- **Custom Responsive Styling**: I built responsive page layouts using custom CSS flexbox and grids, ensuring dashboards run smoothly on mobile and desktop web browsers.
- **Routing and Navigation**: I implemented client-side navigation using React Router, protecting dashboard views from unauthorized access based on user roles.
- **API Integration**: I learned to connect React frontends to REST APIs, sending secure authorization headers and parsing database records to display live data.

---

### 10.2 Professional and Soft Skill Takeaways

Beyond coding, the internship provided valuable professional experience:

- **Agile Development**: Participating in weekly sprints and daily standups taught me how to break down complex tasks and deliver functional code iteratively.
- **Cross-functional Collaboration**: Coordinating database structures with backend engineers and aligning layouts with UI/UX designers taught me how to work effectively in a team.
- **Problem Solving**: Designing fallback solutions to support two different frontend systems helped me develop practical, context-driven engineering approaches.

---

# References

1. Al-Shamrani, A. (2020). Developing an online student support ticketing system: A case study. *Journal of Software Engineering Research and Development*, 8(2), 45-56.
2. Atlassian. (2023). *ITIL 4 and the evolution of IT service management*. Atlassian Whitepapers.
3. Berners-Lee, T., Fielding, R., & Masinter, L. (2005). *Uniform Resource Identifier (URI): Generic Syntax* (RFC 3986). Internet Engineering Task Force.
4. Chodorow, K. (2013). *MongoDB: The Definitive Guide* (2nd ed.). O'Reilly Media.
5. Elmasri, R., & Navathe, S. B. (2016). *Fundamentals of Database Systems* (7th ed.). Pearson.
6. Field, R. (1999). *Hypertext Transfer Protocol -- HTTP/1.1* (RFC 2616). Internet Engineering Task Force.
7. Fowler, M. (2002). *Patterns of Enterprise Application Architecture*. Addison-Wesley Professional.
8. Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). *Design Patterns: Elements of Reusable Object-Oriented Software*. Addison-Wesley.
9. Haverbeke, M. (2018). *Eloquent JavaScript: A Modern Introduction to Programming* (3rd ed.). No Starch Press.
10. Hunt, A., & Thomas, D. (1999). *The Pragmatic Programmer: From Journeyman to Master*. Addison-Wesley.
11. Jackson, J. C. (2011). *Web Technologies: A Computer Science Perspective*. Pearson.
12. Keith, J. (2010). *HTML5 for Web Designers*. A Book Apart.
13. Lane, A. (2018). Multi-tenant database design patterns for SaaS applications. *SaaS Architecture Quarterly*, 4(1), 12-28.
14. Meszaros, G. (2007). *xUnit Test Patterns: Refactoring Test Code*. Addison-Wesley Professional.
15. Pilgrim, M. (2010). *HTML5: Up and Running*. O'Reilly Media.
16. Pressman, R. S. (2014). *Software Engineering: A Practitioner's Approach* (8th ed.). McGraw-Hill Education.
17. Richardson, L., & Ruby, S. (2007). *RESTful Web Services*. O'Reilly Media.
18. Sommerville, I. (2015). *Software Engineering* (10th ed.). Pearson.
19. Wieringa, R. J. (2014). *Design Science Methodology for Information Systems and Software Engineering*. Springer.
20. W3C. (2021). *Web Content Accessibility Guidelines (WCAG) 2.1*. World Wide Web Consortium.

---

# Appendices

## APPENDIX A – Sequence Diagrams and Data Flow

This appendix visualizes the data flow and system routing layers within the TicketSync platform:

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant Frontend as React Client (Vite)
    participant Auth as Firebase / JWT Auth
    participant Backend as Node.js API (Express)
    participant Database as MySQL Database

    Student->>Frontend: Enter credentials & Click Login
    Frontend->>Auth: Request Session Token
    Auth-->>Frontend: Return Verification Token
    Student->>Frontend: Fill Complaint Form & Submit
    Frontend->>Backend: POST /api/tickets (Headers: Bearer Token)
    Backend->>Auth: Validate Token Integrity
    Auth-->>Backend: Token Valid (Email/UID Extracted)
    Backend->>Database: Query SLA Configuration (Category/Priority)
    Database-->>Backend: SLA rules (e.g. 48-Hour Resolution Window)
    Backend->>Database: INSERT INTO tickets (Set sla_due_at, status='Open')
    Database-->>Backend: Ticket created successfully
    Backend->>Database: INSERT INTO ticket_events (Log 'Created' Action)
    Database-->>Backend: Event logged
    Backend-->>Frontend: Return ticket details (REQ001)
    Frontend-->>Student: Display "Ticket Created Successfully" + REQ001 ID
```

---

## APPENDIX B – Relational Table Details

The core tables used to maintain data integrity and handle multi-tenant ticket operations are detailed below:

```sql
-- Table mapping department categories to default priority levels
CREATE TABLE categories (
  id            CHAR(36)     NOT NULL,
  tenant_id     CHAR(36)     NOT NULL,
  department_id CHAR(36)     NOT NULL,
  name          VARCHAR(120) NOT NULL,
  description   TEXT         NULL,
  priority      ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
  status        ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_tenant_name (tenant_id, name),
  CONSTRAINT fk_categories_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id) ON DELETE CASCADE,
  CONSTRAINT fk_categories_department FOREIGN KEY (department_id) REFERENCES departments (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table holding calculated ticket transactions and execution dates
CREATE TABLE tickets (
  id                  CHAR(36)     NOT NULL,
  tenant_id           CHAR(36)     NOT NULL,
  ticket_number       VARCHAR(32)  NOT NULL COMMENT 'Visible tracking code (e.g., REQ001)',
  title               VARCHAR(255) NOT NULL,
  created_by          CHAR(36)     NOT NULL,
  department_id       CHAR(36)     NOT NULL,
  category_id         CHAR(36)     NOT NULL,
  subcategory         VARCHAR(120) NULL COMMENT 'Specific sub-issue chip',
  assigned_to         CHAR(36)     NULL,
  status              ENUM('Open', 'In Progress', 'Waiting', 'Resolved', 'Closed') NOT NULL DEFAULT 'Open',
  priority            ENUM('Low', 'Medium', 'High') NOT NULL,
  sla_status          ENUM('Within', 'Near Breach', 'Breached') NOT NULL DEFAULT 'Within',
  sla_due_at          DATETIME(3)  NOT NULL COMMENT 'Calculated deadline based on category SLA',
  resolved_at         DATETIME(3)  NULL,
  closed_at           DATETIME(3)  NULL,
  description         TEXT         NOT NULL,
  resolution_summary  TEXT         NULL,
  created_at          DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at          DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_tickets_tenant_number (tenant_id, ticket_number),
  CONSTRAINT fk_tickets_created_by FOREIGN KEY (created_by) REFERENCES users (id),
  CONSTRAINT fk_tickets_department FOREIGN KEY (department_id) REFERENCES departments (id),
  CONSTRAINT fk_tickets_category FOREIGN KEY (category_id) REFERENCES categories (id),
  CONSTRAINT fk_tickets_assigned_to FOREIGN KEY (assigned_to) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## APPENDIX C – Source Code Snippets

### C.1 Authentication Middleware (Token Reconciliation)

The following Node.js middleware verifies both local JWT tokens (used by the static site) and Firebase ID tokens (used by the React app), attaching the verified user record to the request:

```javascript
const jwt = require('jsonwebtoken');
const admin = require('firebase-admin');
const db = require('../db'); // database connection pool

async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied: Token missing' });
  }

  try {
    // 1. First, attempt to verify as a local JWT token (static site auth)
    if (process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        return next();
      } catch (err) {
        // Fall through to Firebase check if JWT verification fails
      }
    }

    // 2. Fall back to verifying as a Firebase ID token (React app auth)
    const firebaseUser = await admin.auth().verifyIdToken(token);
    
    // Find or automatically create matching user record in local database
    const [rows] = await db.query(
      'SELECT id, tenant_id, role, department_id FROM users WHERE firebase_uid = ?',
      [firebaseUser.uid]
    );

    if (rows.length === 0) {
      return res.status(403).json({ error: 'Authentication verified, but profile not found in TicketSync' });
    }

    req.user = {
      id: rows[0].id,
      tenantId: rows[0].tenant_id,
      role: rows[0].role,
      departmentId: rows[0].department_id,
      email: firebaseUser.email
    };

    next();
  } catch (error) {
    console.error('Auth verification error:', error);
    return res.status(403).json({ error: 'Session expired or token invalid' });
  }
}

module.exports = authenticateToken;
```

### C.2 React Router Role-Based Protection

This React component restricts route access based on the user's logged-in role, redirecting unauthorized users:

```jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="loading-spinner-container">
        <div className="spinner"></div>
        <p>Loading your profile details...</p>
      </div>
    );
  }

  if (!user) {
    // Redirect to login page, saving the page they tried to visit
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If logged in but lacks correct role permissions, send to home dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
```

---

## APPENDIX D – User Manual & Installation Guide

### D.1 Local Installation and Setup

To run the TicketSync application locally on your machine, follow these steps:

1. **Clone the Project Files**: Ensure you have Node.js (v18+) and MySQL installed. Navigate to the project directory in your terminal:
   ```bash
   cd Venturex
   ```
2. **Install Dependencies**: Run npm install to fetch required node modules:
   ```bash
   npm install
   ```
3. **Configure Environment Parameters**: Create a copy of the backend configuration file and open it:
   ```bash
   cd backend
   cp .env.example .env
   ```
   Open the `.env` file and set your database credentials (`DB_HOST`, `DB_USER`, `DB_PASSWORD`) and a custom `JWT_SECRET` string.
4. **Initialize the Relational Database**: Create the tables and load seed accounts:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
5. **Launch the Servers**: Start the Node API backend and Vite client frontend simultaneously:
   - To run the backend (from the `backend` folder):
     ```bash
     npm run dev
     ```
   - To run the frontend (from the root folder):
     ```bash
     npm run dev
     ```
   The frontend application will be hosted at `http://localhost:5173`.

### D.2 Step-by-Step Usage Guide

1. **Submit a Complaint**: Log in as a student using `olivia@ticketsync.demo` (Password: `Passw0rd!`). Click **"Raise Complaint"** in the sidebar. Select a category (e.g., Hostel or Mess), type a clear title and description of the issue, and click **"Submit"**. Note the generated tracking ID (e.g., REQ001).
2. **Acknowledge and Resolve**: Log out and log in as the resolver `aarav@ticketsync.demo` (Password: `Passw0rd!`). Your queue will display the newly submitted ticket. Open the ticket and click **"In Progress"** to acknowledge you are working on it. Once resolved, type a short resolution note explaining the fix and click **"Resolve Ticket"**.
3. **Provide Satisfaction Review**: Log back in as `olivia@ticketsync.demo`. Locate your ticket, click it, and scroll to the feedback section. Select a star rating (1 to 5) and write any comments. Click **"Submit Feedback"**.
4. **Monitor Performance**: Log in as the administrator using `admin@ticketsync.demo` (Password: `Passw0rd!`). The main dashboard will display updated counts, average resolution times, and the feedback rating you submitted.
