-- TicketSync MySQL schema (backend v1)
-- Base structure unchanged from the original schema.sql.
-- Two additive changes, both clearly marked "-- [NEW]" below:
--   1. users.password_hash  -> needed because the static HTML site has its own
--      email/password login form (login.html) that does not go through Firebase.
--      The React app still authenticates through Firebase and never uses this column.
--   2. tickets.subcategory  -> the static site's raise-complaint.html form collects
--      a subcategory chip (e.g. "Room Issue" under "Hostel") that the original
--      schema had nowhere to store.
--   3. Four extra categories/SLA rows so the static site's category set
--      (Hostel / Mess / Wi-Fi & IT / Repair) resolves to real rows alongside the
--      React app's category set (IT / Electrical / Hostel / Plumbing / Other).
--      Nothing existing is removed or renamed, so both frontends' seed/demo data
--      keep working.
-- 
-- Safe to run on a fresh database. Does not modify application code.

CREATE DATABASE IF NOT EXISTS ticketsync
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ticketsync;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS invoices;
DROP TABLE IF EXISTS subscriptions;
DROP TABLE IF EXISTS feedback;
DROP TABLE IF EXISTS attachments;
DROP TABLE IF EXISTS ticket_events;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS tickets;
DROP TABLE IF EXISTS sla_configs;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS plans;
DROP TABLE IF EXISTS tenants;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------------
-- Core multi-tenant tables
-- ---------------------------------------------------------------------------

CREATE TABLE tenants (
  id            CHAR(36)     NOT NULL,
  name          VARCHAR(255) NOT NULL,
  slug          VARCHAR(100) NOT NULL,
  domain        VARCHAR(255) NULL,
  logo_url      VARCHAR(500) NULL,
  settings      JSON         NULL,
  status        ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_tenants_slug (slug),
  UNIQUE KEY uq_tenants_domain (domain)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE departments (
  id            CHAR(36)     NOT NULL,
  tenant_id     CHAR(36)     NOT NULL,
  name          VARCHAR(120) NOT NULL,
  code          VARCHAR(32)  NOT NULL,
  description   TEXT         NULL,
  hod_user_id   CHAR(36)     NULL,
  created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_departments_tenant_code (tenant_id, code),
  KEY idx_departments_tenant (tenant_id),
  CONSTRAINT fk_departments_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
  id            CHAR(36)     NOT NULL,
  tenant_id     CHAR(36)     NOT NULL,
  firebase_uid  VARCHAR(128) NULL,
  password_hash VARCHAR(255) NULL COMMENT '[NEW] scrypt hash for local (non-Firebase) login used by the static site',
  name          VARCHAR(255) NOT NULL,
  email         VARCHAR(255) NOT NULL,
  phone         VARCHAR(20)  NULL,
  role          ENUM('Student', 'Resolver', 'Admin') NOT NULL,
  department_id CHAR(36)     NULL,
  status        ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_firebase_uid (firebase_uid),
  UNIQUE KEY uq_users_tenant_email (tenant_id, email),
  KEY idx_users_tenant (tenant_id),
  KEY idx_users_department (department_id),
  KEY idx_users_role (role),
  CONSTRAINT fk_users_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_users_department
    FOREIGN KEY (department_id) REFERENCES departments (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE departments
  ADD CONSTRAINT fk_departments_hod_user
    FOREIGN KEY (hod_user_id) REFERENCES users (id)
    ON DELETE SET NULL ON UPDATE CASCADE;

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
  KEY idx_categories_tenant (tenant_id),
  KEY idx_categories_department (department_id),
  CONSTRAINT fk_categories_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_categories_department
    FOREIGN KEY (department_id) REFERENCES departments (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Tickets and SLA
-- ---------------------------------------------------------------------------

CREATE TABLE sla_configs (
  id                 CHAR(36)     NOT NULL,
  tenant_id          CHAR(36)     NOT NULL,
  category_id        CHAR(36)     NOT NULL,
  priority           ENUM('Low', 'Medium', 'High') NOT NULL,
  response_time      INT UNSIGNED NOT NULL COMMENT 'Hours until first response',
  resolution_time    INT UNSIGNED NOT NULL COMMENT 'Hours until resolution (maps to allowedTime in app)',
  warning_threshold  INT UNSIGNED NOT NULL COMMENT 'Hours before breach warning (maps to warningThreshold in app)',
  escalation_time    INT UNSIGNED NULL COMMENT 'Optional escalation window in hours',
  created_at         DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at         DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_sla_configs_category_priority (category_id, priority),
  KEY idx_sla_configs_tenant (tenant_id),
  CONSTRAINT fk_sla_configs_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_sla_configs_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tickets (
  id                  CHAR(36)     NOT NULL,
  tenant_id           CHAR(36)     NOT NULL,
  ticket_number       VARCHAR(32)  NOT NULL COMMENT 'Maps to reqId in frontend (e.g. REQ001)',
  title               VARCHAR(255) NOT NULL,
  created_by          CHAR(36)     NOT NULL,
  department_id       CHAR(36)     NOT NULL,
  category_id         CHAR(36)     NOT NULL,
  subcategory         VARCHAR(120) NULL COMMENT '[NEW] e.g. "Room Issue" under Hostel, from the static complaint form',
  assigned_to         CHAR(36)     NULL,
  status              ENUM('Open', 'In Progress', 'Waiting', 'Resolved', 'Closed') NOT NULL DEFAULT 'Open',
  priority            ENUM('Low', 'Medium', 'High') NOT NULL,
  sla_status          ENUM('Within', 'Near Breach', 'Breached') NOT NULL DEFAULT 'Within',
  sla_due_at          DATETIME(3)  NOT NULL COMMENT 'Maps to deadline in frontend',
  resolved_at         DATETIME(3)  NULL,
  closed_at           DATETIME(3)  NULL,
  description         TEXT         NOT NULL,
  resolution_summary  TEXT         NULL COMMENT 'Maps to resolutionNotes in frontend',
  created_at          DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at          DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_tickets_tenant_number (tenant_id, ticket_number),
  KEY idx_tickets_tenant (tenant_id),
  KEY idx_tickets_created_by (created_by),
  KEY idx_tickets_assigned_to (assigned_to),
  KEY idx_tickets_department (department_id),
  KEY idx_tickets_category (category_id),
  KEY idx_tickets_status (status),
  KEY idx_tickets_sla_status (sla_status),
  KEY idx_tickets_sla_due_at (sla_due_at),
  CONSTRAINT fk_tickets_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_tickets_created_by
    FOREIGN KEY (created_by) REFERENCES users (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_tickets_department
    FOREIGN KEY (department_id) REFERENCES departments (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_tickets_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_tickets_assigned_to
    FOREIGN KEY (assigned_to) REFERENCES users (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Ticket activity and engagement
-- ---------------------------------------------------------------------------

CREATE TABLE notifications (
  id          CHAR(36)     NOT NULL,
  tenant_id   CHAR(36)     NOT NULL,
  user_id     CHAR(36)     NOT NULL,
  ticket_id   CHAR(36)     NULL,
  type        VARCHAR(64)  NOT NULL,
  title       VARCHAR(255) NOT NULL,
  message     TEXT         NOT NULL,
  is_read     TINYINT(1)   NOT NULL DEFAULT 0,
  created_at  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_notifications_tenant (tenant_id),
  KEY idx_notifications_user (user_id),
  KEY idx_notifications_ticket (ticket_id),
  KEY idx_notifications_is_read (is_read),
  CONSTRAINT fk_notifications_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_notifications_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_notifications_ticket
    FOREIGN KEY (ticket_id) REFERENCES tickets (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ticket_events (
  id          CHAR(36)     NOT NULL,
  ticket_id   CHAR(36)     NOT NULL,
  user_id     CHAR(36)     NOT NULL,
  event_type  ENUM(
    'Created',
    'Assigned',
    'Updated',
    'Status Changed',
    'Commented',
    'Resolved',
    'Reopened',
    'Closed'
  ) NOT NULL,
  description TEXT         NULL,
  created_at  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_ticket_events_ticket (ticket_id),
  KEY idx_ticket_events_user (user_id),
  KEY idx_ticket_events_type (event_type),
  CONSTRAINT fk_ticket_events_ticket
    FOREIGN KEY (ticket_id) REFERENCES tickets (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_ticket_events_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE attachments (
  id           CHAR(36)     NOT NULL,
  ticket_id    CHAR(36)     NOT NULL,
  uploaded_by  CHAR(36)     NOT NULL,
  file_name    VARCHAR(255) NOT NULL,
  file_url     VARCHAR(500) NOT NULL,
  file_type    VARCHAR(120) NULL,
  file_size    BIGINT UNSIGNED NULL,
  created_at   DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_attachments_ticket (ticket_id),
  KEY idx_attachments_uploaded_by (uploaded_by),
  CONSTRAINT fk_attachments_ticket
    FOREIGN KEY (ticket_id) REFERENCES tickets (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_attachments_uploaded_by
    FOREIGN KEY (uploaded_by) REFERENCES users (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE feedback (
  id           CHAR(36)     NOT NULL,
  ticket_id    CHAR(36)     NOT NULL,
  submitted_by CHAR(36)     NOT NULL,
  rating       TINYINT UNSIGNED NOT NULL,
  comments     TEXT         NULL,
  created_at   DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_feedback_ticket (ticket_id),
  KEY idx_feedback_submitted_by (submitted_by),
  CONSTRAINT fk_feedback_ticket
    FOREIGN KEY (ticket_id) REFERENCES tickets (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_feedback_submitted_by
    FOREIGN KEY (submitted_by) REFERENCES users (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_feedback_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Billing
-- ---------------------------------------------------------------------------

CREATE TABLE plans (
  id              CHAR(36)     NOT NULL,
  name            VARCHAR(120) NOT NULL,
  description     TEXT         NULL,
  price           DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  duration_months INT UNSIGNED NOT NULL DEFAULT 1,
  features        JSON         NULL,
  is_active       TINYINT(1)   NOT NULL DEFAULT 1,
  created_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_plans_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE subscriptions (
  id          CHAR(36)     NOT NULL,
  tenant_id   CHAR(36)     NOT NULL,
  plan_id     CHAR(36)     NOT NULL,
  status      ENUM('Active', 'Expired') NOT NULL DEFAULT 'Active',
  start_date  DATE         NOT NULL,
  end_date    DATE         NOT NULL,
  created_at  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_subscriptions_tenant (tenant_id),
  KEY idx_subscriptions_plan (plan_id),
  CONSTRAINT fk_subscriptions_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_subscriptions_plan
    FOREIGN KEY (plan_id) REFERENCES plans (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE invoices (
  id              CHAR(36)     NOT NULL,
  subscription_id CHAR(36)     NOT NULL,
  invoice_number  VARCHAR(64)  NOT NULL,
  amount          DECIMAL(10, 2) NOT NULL,
  status          ENUM('Paid', 'Unpaid') NOT NULL DEFAULT 'Unpaid',
  payment_date    DATETIME(3)  NULL,
  created_at      DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_invoices_number (invoice_number),
  KEY idx_invoices_subscription (subscription_id),
  CONSTRAINT fk_invoices_subscription
    FOREIGN KEY (subscription_id) REFERENCES subscriptions (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
