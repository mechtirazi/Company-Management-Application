import { apiRequest } from "../utils/api";

// Fetch teams. Accepts an optional token to stay consistent with other API helpers.
export const fetchTeams = (token) => apiRequest("/teams", "GET", null, token);
