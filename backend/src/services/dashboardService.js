const { query } = require("../config/db");

/** Powers admin-dashboard.html's summary cards. */
async function getStats(tenantId) {
  const [statusCounts, priorityCounts, slaCounts, totals] = await Promise.all([
    query(
      `SELECT status, COUNT(*) AS count FROM tickets WHERE tenant_id = ? GROUP BY status`,
      [tenantId]
    ),
    query(
      `SELECT priority, COUNT(*) AS count FROM tickets WHERE tenant_id = ? GROUP BY priority`,
      [tenantId]
    ),
    query( 
      `SELECT sla_status, COUNT(*) AS count FROM tickets WHERE tenant_id = ? GROUP BY sla_status`,
      [tenantId]
    ),
    query(
      `SELECT
         COUNT(*) AS total_tickets,
         SUM(status IN ('Open','In Progress','Waiting')) AS open_tickets,
         SUM(status = 'Resolved') AS resolved_tickets,
         SUM(status = 'Closed') AS closed_tickets,
         SUM(sla_status = 'Breached') AS breached_tickets,
         ROUND(AVG(CASE WHEN resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR, created_at, resolved_at) END), 1) AS avg_resolution_hours
       FROM tickets WHERE tenant_id = ?`,
      [tenantId]
    ),
  ]);

  return {
    totals: totals[0],
    byStatus: Object.fromEntries(statusCounts.map((r) => [r.status, r.count])),
    byPriority: Object.fromEntries(priorityCounts.map((r) => [r.priority, r.count])),
    bySlaStatus: Object.fromEntries(slaCounts.map((r) => [r.sla_status, r.count])),
  };
}

/** Powers admin-sla-analytics.html. */
async function getSlaAnalytics(tenantId) {
  return query(
    `SELECT
       c.name AS category,
       t.priority,
       COUNT(*) AS total,
       SUM(t.sla_status = 'Within') AS within,
       SUM(t.sla_status = 'Near Breach') AS near_breach,
       SUM(t.sla_status = 'Breached') AS breached,
       ROUND(100 * SUM(t.sla_status != 'Breached') / COUNT(*), 1) AS compliance_pct
     FROM tickets t
     JOIN categories c ON c.id = t.category_id
     WHERE t.tenant_id = ?
     GROUP BY c.name, t.priority
     ORDER BY c.name, FIELD(t.priority, 'High','Medium','Low')`,
    [tenantId]
  );
}

/** Powers admin-dept-performance.html. */
async function getDepartmentPerformance(tenantId) {
  return query(
    `SELECT
       d.name AS department,
       COUNT(t.id) AS total_tickets,
       SUM(t.status IN ('Open','In Progress','Waiting')) AS open_tickets,
       SUM(t.status IN ('Resolved','Closed')) AS resolved_tickets,
       SUM(t.sla_status = 'Breached') AS breached_tickets,
       ROUND(AVG(CASE WHEN t.resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR, t.created_at, t.resolved_at) END), 1) AS avg_resolution_hours
     FROM departments d
     LEFT JOIN tickets t ON t.department_id = d.id AND t.tenant_id = d.tenant_id
     WHERE d.tenant_id = ?
     GROUP BY d.name
     ORDER BY total_tickets DESC`,
    [tenantId]
  );
}

/** Powers admin-resource-allocation.html: staff workload. */
async function getResourceAllocation(tenantId) {
  return query(
    `SELECT
       u.id AS staff_id,
       u.name AS staff_name,
       d.name AS department,
       COUNT(t.id) AS assigned_tickets,
       SUM(t.status IN ('Open','In Progress','Waiting')) AS active_tickets,
       SUM(t.status = 'Resolved') AS resolved_tickets,
       SUM(t.sla_status = 'Breached') AS breached_tickets
     FROM users u
     LEFT JOIN departments d ON d.id = u.department_id
     LEFT JOIN tickets t ON t.assigned_to = u.id
     WHERE u.tenant_id = ? AND u.role = 'Resolver'
     GROUP BY u.id, u.name, d.name
     ORDER BY assigned_tickets DESC`,
    [tenantId]
  );
}

module.exports = { getStats, getSlaAnalytics, getDepartmentPerformance, getResourceAllocation };
