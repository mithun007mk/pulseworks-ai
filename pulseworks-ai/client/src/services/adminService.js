import { apiRequest } from "./api";

export const fetchAdminUsers = (page = 1, limit = 10) =>
  apiRequest(`/api/v1/admin/users?page=${page}&limit=${limit}`);
