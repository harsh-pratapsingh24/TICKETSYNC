/**
 * issue-config.js
 * ---------------------------------------------------------------------------
 * Central configuration for the Raise Ticket cascading dropdowns.
 *
 * Structure:
 *   Department → Subcategory → Specific Issue → { severity, requiresRoom }
 *
 * severity     : hidden score 0–100 used to auto-calculate priority.
 * requiresRoom : when true, the "Room / Location No." field is shown.
 *
 * To add a new issue, department, or subcategory, edit ONLY this file.
 * Nothing else in the app needs to change.
 * ---------------------------------------------------------------------------
 */

export const ISSUE_CONFIG = {
  Hostel: {
    icon: "hotel",
    subcategories: {
      "Wi-Fi": {
        requiresRoom: true,
        issues: {
          "No Internet": 75,
          "Slow Internet": 45,
          "Frequent Disconnects": 55,
          "Router Not Working": 70,
        },
      },
      Electricity: {
        requiresRoom: true,
        issues: {
          "Power Outage": 90,
          "Fan Not Working": 50,
          "Tube Light Issue": 30,
          "Switch Board Issue": 80,
        },
      },
      Plumbing: {
        requiresRoom: true,
        issues: {
          "Water Leakage": 65,
          "No Water": 85,
          "Drain Blocked": 60,
          "Flush Issue": 55,
        },
      },
      Room: {
        requiresRoom: true,
        issues: {
          "Broken Furniture": 40,
          "Door Lock": 70,
          Window: 45,
          "Pest Issue": 60,
        },
      },
      Cleaning: {
        requiresRoom: true,
        issues: {
          "Room Dirty": 35,
          "Washroom Dirty": 45,
          "Garbage Not Collected": 40,
        },
      },
    },
  },

  IT: {
    icon: "computer",
    subcategories: {
      Network: {
        requiresRoom: false,
        issues: {
          "Campus Wi-Fi Down": 80,
          "VPN Not Working": 60,
          "Slow Network": 45,
          "Portal Not Loading": 55,
        },
      },
      Account: {
        requiresRoom: false,
        issues: {
          "Password Reset": 30,
          "Account Locked": 65,
          "Email Not Working": 55,
          "Login Failure": 60,
        },
      },
      Hardware: {
        requiresRoom: true,
        issues: {
          "Lab PC Not Working": 60,
          "Projector Issue": 50,
          "Printer Problem": 40,
          "Peripheral Not Detected": 35,
        },
      },
      Software: {
        requiresRoom: false,
        issues: {
          "Software Installation": 30,
          "License Expired": 50,
          "Application Crash": 55,
          "Update Required": 25,
        },
      },
    },
  },

  Academics: {
    icon: "school",
    subcategories: {
      Examination: {
        requiresRoom: false,
        issues: {
          "Result Discrepancy": 75,
          "Hall Ticket Issue": 80,
          "Re-evaluation Request": 60,
          "Exam Schedule Clash": 70,
        },
      },
      Attendance: {
        requiresRoom: false,
        issues: {
          "Attendance Not Updated": 55,
          "Wrong Attendance Marked": 60,
          "Leave Not Approved": 45,
        },
      },
      Course: {
        requiresRoom: false,
        issues: {
          "Course Registration": 65,
          "Add / Drop Request": 50,
          "Timetable Clash": 55,
          "Credit Discrepancy": 60,
        },
      },
      Faculty: {
        requiresRoom: false,
        issues: {
          "Classes Not Conducted": 65,
          "Grievance Against Faculty": 70,
          "Study Material Not Provided": 40,
        },
      },
    },
  },

  Maintenance: {
    icon: "construction",
    subcategories: {
      Carpentry: {
        requiresRoom: true,
        issues: {
          "Broken Door": 60,
          "Damaged Furniture": 45,
          "Window Repair": 50,
          "Cupboard Issue": 35,
        },
      },
      Electrical: {
        requiresRoom: true,
        issues: {
          "Short Circuit": 95,
          "Faulty Wiring": 85,
          "AC Not Working": 55,
          "Socket Not Working": 45,
        },
      },
      Plumbing: {
        requiresRoom: true,
        issues: {
          "Pipe Burst": 90,
          "Tap Leakage": 50,
          "Blocked Drain": 60,
          "Water Heater Issue": 55,
        },
      },
      Civil: {
        requiresRoom: true,
        issues: {
          "Wall Crack": 65,
          "Ceiling Leakage": 70,
          "Floor Damage": 50,
          "Paint Peeling": 25,
        },
      },
    },
  },

  Security: {
    icon: "shield",
    subcategories: {
      Access: {
        requiresRoom: false,
        issues: {
          "ID Card Lost": 60,
          "Access Denied": 55,
          "Gate Pass Issue": 45,
          "Biometric Not Working": 50,
        },
      },
      Safety: {
        requiresRoom: true,
        issues: {
          "Fire Hazard": 100,
          "Suspicious Activity": 90,
          "Broken CCTV": 65,
          "Emergency Light Out": 55,
        },
      },
      Theft: {
        requiresRoom: true,
        issues: {
          "Stolen Belongings": 85,
          "Missing Equipment": 70,
          "Vehicle Theft": 90,
        },
      },
      Parking: {
        requiresRoom: false,
        issues: {
          "Unauthorized Parking": 40,
          "Vehicle Damage": 55,
          "No Parking Space": 30,
        },
      },
    },
  },

  Mess: {
    icon: "restaurant",
    subcategories: {
      "Food Quality": {
        requiresRoom: false,
        issues: {
          "Stale Food": 80,
          "Undercooked Food": 70,
          "Foreign Object in Food": 95,
          "Taste Issue": 35,
        },
      },
      Hygiene: {
        requiresRoom: false,
        issues: {
          "Dirty Utensils": 60,
          "Unclean Dining Area": 55,
          "Pest in Kitchen": 90,
        },
      },
      Service: {
        requiresRoom: false,
        issues: {
          "Long Waiting Time": 40,
          "Insufficient Quantity": 50,
          "Rude Staff": 45,
          "Menu Not Followed": 35,
        },
      },
    },
  },
};

/**
 * Priority thresholds:
 *   0–39   → Low
 *   40–69  → Medium
 *   70–100 → High
 */
export function severityToPriority(score) {
  if (score >= 70) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

/** Return the department keys (for rendering the first dropdown). */
export function getDepartments() {
  return Object.keys(ISSUE_CONFIG);
}

/** Return subcategory keys for a department. */
export function getSubcategories(department) {
  const dept = ISSUE_CONFIG[department];
  return dept ? Object.keys(dept.subcategories) : [];
}

/** Return specific-issue names for a department + subcategory. */
export function getIssues(department, subcategory) {
  const sub = ISSUE_CONFIG[department]?.subcategories?.[subcategory];
  return sub ? Object.keys(sub.issues) : [];
}

/** Return the hidden severity score for a specific issue. */
export function getSeverity(department, subcategory, issue) {
  return ISSUE_CONFIG[department]?.subcategories?.[subcategory]?.issues?.[issue] ?? 0;
}

/** Whether the selected subcategory needs a room / location number. */
export function requiresRoom(department, subcategory) {
  return Boolean(
    ISSUE_CONFIG[department]?.subcategories?.[subcategory]?.requiresRoom
  );
}
