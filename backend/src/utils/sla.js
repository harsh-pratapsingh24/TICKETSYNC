const HOUR_MS = 3_600_000;

/** sla_due_at = now + resolution_time hours */
function computeDueAt(resolutionTimeHours, from = new Date()) {
  return new Date(from.getTime() + resolutionTimeHours * HOUR_MS);
}

/**
 * Recomputes Within / Near Breach / Breached from the due date and the
 * category's warning threshold. Resolved/Closed tickets freeze at 'Within'
 * unless they were already breached when they closed.
 */ 
function computeSlaStatus({ status, dueAt, warningThresholdHours, resolvedAt, now = new Date() }) {
  const reference = (status === "Resolved" || status === "Closed") && resolvedAt ? new Date(resolvedAt) : now;
  const due = new Date(dueAt);
  const msRemaining = due.getTime() - reference.getTime();

  if (msRemaining < 0) return "Breached";
  if (msRemaining <= warningThresholdHours * HOUR_MS) return "Near Breach";
  return "Within";
}

module.exports = { computeDueAt, computeSlaStatus };
