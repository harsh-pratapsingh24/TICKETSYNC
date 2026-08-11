import { apiRequest } from "./apiClient";

export const login = (email, password) =>
  apiRequest("/auth/login", { method: "POST", body: { email, password }, auth: false });

export const adminLogin = (email, password) =>
  apiRequest("/auth/admin-login", { method: "POST", body: { email, password }, auth: false });

export const registerUser = (fullName, email, password) =>
  apiRequest("/auth/register", { method: "POST", body: { fullName, email, password }, auth: false });

export const fetchMe = () => apiRequest("/auth/me");

export const updateProfile = (changes) =>
  apiRequest("/users/me", { method: "PATCH", body: changes });

export const fetchTickets = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "all") {
      query.set(key, String(value));
    }
  });
  query.set("limit", query.get("limit") || "200");
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return apiRequest(`/tickets${suffix}`);
};

export const createTicket = (payload) =>
  apiRequest("/tickets", { method: "POST", body: payload });

export const changeTicketStatus = (id, payload) =>
  apiRequest(`/tickets/${id}/status`, { method: "PATCH", body: payload });

export const cancelTicket = (id) =>
  apiRequest(`/tickets/${id}/cancel`, { method: "PATCH" });

export const assignTicket = (id, assignedTo) =>
  apiRequest(`/tickets/${id}/assign`, { method: "PATCH", body: { assignedTo } });

export const fetchStaff = () => apiRequest("/users/staff");

export const fetchCategories = () => apiRequest("/categories");

export const fetchSlaConfigs = () => apiRequest("/sla-configs");

export const upsertSlaConfig = (payload) =>
  apiRequest("/admin/sla-configs", { method: "PUT", body: payload });
