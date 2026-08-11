export const ROLES = {
  USER: "USER",
  STAFF: "STAFF",
  ADMIN: "ADMIN",
};

/** Temporary default until Express + MariaDB returns the real role. */
export const DEFAULT_ROLE = ROLES.USER;

export const roleHomePath = (role = DEFAULT_ROLE) => {
  switch (role) {
    case ROLES.STAFF:
      return "/staff";
    case ROLES.ADMIN:
      return "/admin";
    case ROLES.USER:
    default:
      return "/user";
  }
};
