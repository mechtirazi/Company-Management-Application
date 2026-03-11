import { apiRequest } from "../utils/api";

export const fetchLogs = async (token) => {
  return await apiRequest("/logs", "GET", null, token);
};
