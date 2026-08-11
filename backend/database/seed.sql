-- TicketSync demo seed data (backend v1)
-- Mirrors src/data/seed.js so the database matches the React app's demo model,
-- plus [NEW] additions so the static HTML site's login form and category set
-- also have real rows to work against.
-- Run after schema.sql.

USE ticketsync; 

SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE invoices;
TRUNCATE TABLE subscriptions;
TRUNCATE TABLE feedback;
TRUNCATE TABLE attachments;
TRUNCATE TABLE ticket_events;
TRUNCATE TABLE notifications;
TRUNCATE TABLE tickets;
TRUNCATE TABLE sla_configs;
TRUNCATE TABLE categories;
TRUNCATE TABLE users;
TRUNCATE TABLE departments;
TRUNCATE TABLE plans;
TRUNCATE TABLE tenants;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------------
-- Tenant and billing
-- ---------------------------------------------------------------------------

INSERT INTO tenants (id, name, slug, domain, logo_url, settings, status) VALUES
(
  'tenant-demo',
  'TicketSync Demo Campus',
  'demo-campus',
  'demo.ticketsync.local',
  NULL,
  JSON_OBJECT(
    'timezone', 'Asia/Kolkata',
    'defaultPriority', 'Medium',
    'theme', 'light'
  ),
  'Active'
);

INSERT INTO plans (id, name, description, price, duration_months, features, is_active) VALUES
(
  'plan-foundation',
  'Foundation',
  'Starter plan for small institutions',
  0.00,
  12,
  JSON_ARRAY('3 Departments', '200 Tickets / month'),
  1
),
(
  'plan-starter',
  'Starter',
  'Preferred institutional plan',
  2999.00,
  12,
  JSON_ARRAY('Unlimited Departments', 'Unlimited Tickets', 'Advanced SLA Engine', 'Compliance Reports'),
  1
);

INSERT INTO subscriptions (id, tenant_id, plan_id, status, start_date, end_date) VALUES
(
  'sub-demo',
  'tenant-demo',
  'plan-foundation',
  'Active',
  CURDATE(),
  DATE_ADD(CURDATE(), INTERVAL 12 MONTH)
);

INSERT INTO invoices (id, subscription_id, invoice_number, amount, status, payment_date) VALUES
(
  'inv-demo-001',
  'sub-demo',
  'INV-DEMO-001',
  0.00,
  'Paid',
  NOW(3)
);

-- ---------------------------------------------------------------------------
-- Departments (aligned with frontend categories)
-- ---------------------------------------------------------------------------

INSERT INTO departments (id, tenant_id, name, code, description, hod_user_id) VALUES
('dept-it',         'tenant-demo', 'Information Technology', 'IT',         'Network, software, and hardware support', NULL),
('dept-electrical', 'tenant-demo', 'Electrical',             'ELEC',       'Electrical maintenance and lighting',     NULL),
('dept-hostel',     'tenant-demo', 'Hostel',                 'HOSTEL',     'Hostel facilities and room maintenance',  NULL),
('dept-plumbing',   'tenant-demo', 'Plumbing',               'PLUMB',      'Plumbing and water supply issues',        NULL),
('dept-other',      'tenant-demo', 'General Services',       'OTHER',      'Miscellaneous campus requests',           NULL);

-- ---------------------------------------------------------------------------
-- Users (frontend roles: User -> Student, Staff -> Resolver, Admin -> Admin)
-- [NEW] password_hash added for all five demo users so the static site's
-- login.html / admin login tab can authenticate locally.
-- Demo password for every seeded user: Passw0rd!
-- (hash uses Node's built-in crypto.scrypt, see backend/src/utils/password.js)
-- ---------------------------------------------------------------------------

INSERT INTO users (id, tenant_id, firebase_uid, password_hash, name, email, phone, role, department_id, status) VALUES
('demo-user',   'tenant-demo', NULL, 'scrypt$4e2d4277a75dd8de4812bdf53884112a$5841e2877fdefd607cf377d794bd60598eacd70a1160dfef1a7cbd864692f37ca63b848465abacaa6504a10fe8b416c5c65b993ecab992cf9395a25d85e977a2', 'Olivia Brown',  'olivia@ticketsync.demo',  '9876540000', 'Student',  NULL,      'Active'),
('demo-user-2', 'tenant-demo', NULL, 'scrypt$4e2d4277a75dd8de4812bdf53884112a$5841e2877fdefd607cf377d794bd60598eacd70a1160dfef1a7cbd864692f37ca63b848465abacaa6504a10fe8b416c5c65b993ecab992cf9395a25d85e977a2', 'Rahul Verma',   'rahul@ticketsync.demo',   '9876541111', 'Student',  NULL,      'Active'),
('staff-1',     'tenant-demo', NULL, 'scrypt$4e2d4277a75dd8de4812bdf53884112a$5841e2877fdefd607cf377d794bd60598eacd70a1160dfef1a7cbd864692f37ca63b848465abacaa6504a10fe8b416c5c65b993ecab992cf9395a25d85e977a2', 'Aarav Mehta',   'aarav@ticketsync.demo',   '9876543210', 'Resolver', 'dept-it', 'Active'),
('staff-2',     'tenant-demo', NULL, 'scrypt$4e2d4277a75dd8de4812bdf53884112a$5841e2877fdefd607cf377d794bd60598eacd70a1160dfef1a7cbd864692f37ca63b848465abacaa6504a10fe8b416c5c65b993ecab992cf9395a25d85e977a2', 'Priya Sharma',  'priya@ticketsync.demo',   '9876501234', 'Resolver', 'dept-plumbing', 'Active'),
('demo-admin',  'tenant-demo', NULL, 'scrypt$4e2d4277a75dd8de4812bdf53884112a$5841e2877fdefd607cf377d794bd60598eacd70a1160dfef1a7cbd864692f37ca63b848465abacaa6504a10fe8b416c5c65b993ecab992cf9395a25d85e977a2', 'Jordan Lee',    'admin@ticketsync.demo',   '9876500000', 'Admin',    NULL,      'Active');

UPDATE departments SET hod_user_id = 'staff-1' WHERE id = 'dept-it';
UPDATE departments SET hod_user_id = 'staff-2' WHERE id = 'dept-plumbing';

-- ---------------------------------------------------------------------------
-- Categories used in the UI dropdowns
-- React app set (unchanged): IT, Electrical, Hostel, Plumbing, Other
-- [NEW] Static site set added alongside: Mess, Wi-Fi & IT, Repair
-- ('Hostel' is shared by both frontends and already existed.)
-- ---------------------------------------------------------------------------

INSERT INTO categories (id, tenant_id, department_id, name, description, priority, status) VALUES
('cat-it',         'tenant-demo', 'dept-it',         'IT',         'IT support requests',              'Medium', 'Active'),
('cat-electrical', 'tenant-demo', 'dept-electrical', 'Electrical', 'Electrical maintenance requests',  'Medium', 'Active'),
('cat-hostel',     'tenant-demo', 'dept-hostel',     'Hostel',     'Hostel-related requests',          'Medium', 'Active'),
('cat-plumbing',   'tenant-demo', 'dept-plumbing',   'Plumbing',   'Plumbing-related requests',        'Medium', 'Active'),
('cat-other',      'tenant-demo', 'dept-other',      'Other',      'General campus requests',          'Medium', 'Active'),
('cat-mess',       'tenant-demo', 'dept-other',      'Mess',       'Mess and dining requests',         'Medium', 'Active'),
('cat-wifi-it',    'tenant-demo', 'dept-it',         'Wi-Fi & IT', 'Wi-Fi and IT requests (static site form)', 'Medium', 'Active'),
('cat-repair',     'tenant-demo', 'dept-other',      'Repair',     'General repair requests (static site form)', 'Medium', 'Active');

-- ---------------------------------------------------------------------------
-- SLA rules (maps seedRules: allowedTime -> resolution_time, warningThreshold -> warning_threshold)
-- [NEW] rows added for Mess / Wi-Fi & IT / Repair, reusing the same numbers as
-- their parent department's existing category (Other / IT / Other) so ticket
-- creation from the static site always finds a matching SLA rule.
-- ---------------------------------------------------------------------------

INSERT INTO sla_configs (
  id, tenant_id, category_id, priority,
  response_time, resolution_time, warning_threshold, escalation_time
) VALUES
('sla-it-high',         'tenant-demo', 'cat-it',         'High',   4,  24, 10, 12),
('sla-it-medium',       'tenant-demo', 'cat-it',         'Medium', 8,  48, 12, 24),
('sla-it-low',          'tenant-demo', 'cat-it',         'Low',    12, 72, 24, 36),
('sla-electrical-high', 'tenant-demo', 'cat-electrical', 'High',   2,  12,  4,  6),
('sla-electrical-med',  'tenant-demo', 'cat-electrical', 'Medium', 4,  24,  8, 12),
('sla-electrical-low',  'tenant-demo', 'cat-electrical', 'Low',    8,  48, 12, 24),
('sla-hostel-high',     'tenant-demo', 'cat-hostel',     'High',   4,  24,  8, 12),
('sla-hostel-medium',   'tenant-demo', 'cat-hostel',     'Medium', 8,  48, 12, 24),
('sla-hostel-low',      'tenant-demo', 'cat-hostel',     'Low',    12, 72, 24, 36),
('sla-plumbing-high',   'tenant-demo', 'cat-plumbing',   'High',   2,  12,  4,  6),
('sla-plumbing-medium', 'tenant-demo', 'cat-plumbing',   'Medium', 4,  24,  8, 12),
('sla-plumbing-low',    'tenant-demo', 'cat-plumbing',   'Low',    8,  48, 12, 24),
('sla-other-high',      'tenant-demo', 'cat-other',      'High',   4,  24, 10, 12),
('sla-other-medium',    'tenant-demo', 'cat-other',      'Medium', 8,  48, 12, 24),
('sla-other-low',       'tenant-demo', 'cat-other',      'Low',    12, 72, 24, 36),
('sla-mess-high',       'tenant-demo', 'cat-mess',       'High',   4,  24, 10, 12),
('sla-mess-medium',     'tenant-demo', 'cat-mess',       'Medium', 8,  48, 12, 24),
('sla-mess-low',        'tenant-demo', 'cat-mess',       'Low',    12, 72, 24, 36),
('sla-wifiit-high',     'tenant-demo', 'cat-wifi-it',    'High',   4,  24, 10, 12),
('sla-wifiit-medium',   'tenant-demo', 'cat-wifi-it',    'Medium', 8,  48, 12, 24),
('sla-wifiit-low',      'tenant-demo', 'cat-wifi-it',    'Low',    12, 72, 24, 36),
('sla-repair-high',     'tenant-demo', 'cat-repair',     'High',   4,  24, 10, 12),
('sla-repair-medium',   'tenant-demo', 'cat-repair',     'Medium', 8,  48, 12, 24),
('sla-repair-low',      'tenant-demo', 'cat-repair',     'Low',    12, 72, 24, 36);

-- ---------------------------------------------------------------------------
-- Tickets (mirrors seedRequests)
-- ---------------------------------------------------------------------------

INSERT INTO tickets (
  id, tenant_id, ticket_number, title, created_by, department_id, category_id,
  assigned_to, status, priority, sla_status, sla_due_at, resolved_at, closed_at,
  description, resolution_summary, created_at, updated_at
) VALUES
(
  'r1', 'tenant-demo', 'REQ001', 'Wi-Fi disconnects frequently',
  'demo-user', 'dept-it', 'cat-it', 'staff-1',
  'In Progress', 'High', 'Near Breach',
  DATE_ADD(NOW(3), INTERVAL 5 HOUR), NULL, NULL,
  'The connection drops every few minutes in the study area.',
  'Router diagnostics are in progress.',
  DATE_SUB(NOW(3), INTERVAL 18 HOUR),
  DATE_SUB(NOW(3), INTERVAL 2 HOUR)
),
(
  'r2', 'tenant-demo', 'REQ002', 'Leaking washroom tap',
  'demo-user', 'dept-plumbing', 'cat-plumbing', 'staff-2',
  'Open', 'Medium', 'Within',
  DATE_ADD(NOW(3), INTERVAL 26 HOUR), NULL, NULL,
  'The tap on the second floor is leaking continuously.',
  NULL,
  DATE_SUB(NOW(3), INTERVAL 6 HOUR),
  DATE_SUB(NOW(3), INTERVAL 6 HOUR)
),
(
  'r3', 'tenant-demo', 'REQ003', 'Replace corridor light',
  'demo-user', 'dept-electrical', 'cat-electrical', 'staff-1',
  'Resolved', 'Low', 'Within',
  DATE_SUB(NOW(3), INTERVAL 12 HOUR),
  DATE_SUB(NOW(3), INTERVAL 20 HOUR),
  DATE_SUB(NOW(3), INTERVAL 20 HOUR),
  'One corridor light is no longer working.',
  'The faulty bulb was replaced.',
  DATE_SUB(NOW(3), INTERVAL 60 HOUR),
  DATE_SUB(NOW(3), INTERVAL 20 HOUR)
),
(
  'r4', 'tenant-demo', 'REQ004', 'Room lock is jammed',
  'demo-user-2', 'dept-hostel', 'cat-hostel', 'staff-2',
  'In Progress', 'High', 'Breached',
  DATE_SUB(NOW(3), INTERVAL 7 HOUR), NULL, NULL,
  'The room lock cannot be opened reliably.',
  'Replacement lock requested.',
  DATE_SUB(NOW(3), INTERVAL 34 HOUR),
  DATE_SUB(NOW(3), INTERVAL 3 HOUR)
),
(
  'r5', 'tenant-demo', 'REQ005', 'Projector cable required',
  'demo-user-2', 'dept-it', 'cat-it', NULL,
  'Open', 'Low', 'Within',
  DATE_ADD(NOW(3), INTERVAL 48 HOUR), NULL, NULL,
  'HDMI cable is missing from seminar room.',
  NULL,
  DATE_SUB(NOW(3), INTERVAL 2 HOUR),
  DATE_SUB(NOW(3), INTERVAL 2 HOUR)
);

-- ---------------------------------------------------------------------------
-- Sample ticket history and feedback for resolved ticket
-- ---------------------------------------------------------------------------

INSERT INTO ticket_events (id, ticket_id, user_id, event_type, description, created_at) VALUES
('evt-r1-created', 'r1', 'demo-user', 'Created', 'Ticket created by student', DATE_SUB(NOW(3), INTERVAL 18 HOUR)),
('evt-r1-assigned', 'r1', 'demo-admin', 'Assigned', 'Assigned to Aarav Mehta', DATE_SUB(NOW(3), INTERVAL 16 HOUR)),
('evt-r1-updated', 'r1', 'staff-1', 'Status Changed', 'Status changed to In Progress', DATE_SUB(NOW(3), INTERVAL 2 HOUR)),
('evt-r3-created', 'r3', 'demo-user', 'Created', 'Ticket created by student', DATE_SUB(NOW(3), INTERVAL 60 HOUR)),
('evt-r3-resolved', 'r3', 'staff-1', 'Resolved', 'Faulty bulb replaced', DATE_SUB(NOW(3), INTERVAL 20 HOUR));

INSERT INTO feedback (id, ticket_id, submitted_by, rating, comments, created_at) VALUES
(
  'fb-r3',
  'r3',
  'demo-user',
  5,
  'Issue resolved quickly and staff communication was clear.',
  DATE_SUB(NOW(3), INTERVAL 19 HOUR)
);

INSERT INTO notifications (id, tenant_id, user_id, ticket_id, type, title, message, is_read, created_at) VALUES
(
  'notif-001',
  'tenant-demo',
  'demo-user',
  'r1',
  'ticket_update',
  'Ticket In Progress',
  'Your ticket REQ001 is now being worked on.',
  0,
  DATE_SUB(NOW(3), INTERVAL 2 HOUR)
),
(
  'notif-002',
  'tenant-demo',
  'staff-1',
  'r1',
  'ticket_assigned',
  'Ticket Assigned',
  'Ticket REQ001 has been assigned to you.',
  1,
  DATE_SUB(NOW(3), INTERVAL 16 HOUR)
),
(
  'notif-003',
  'tenant-demo',
  'demo-user',
  'r3',
  'ticket_resolved',
  'Ticket Resolved',
  'Your ticket REQ003 has been resolved.',
  1,
  DATE_SUB(NOW(3), INTERVAL 20 HOUR)
);
