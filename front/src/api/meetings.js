import { apiRequest } from "../utils/api";

export const getMeetings = async (token) =>
  apiRequest("/meetings", "GET", null, token);

export const createMeeting = async (form, token) =>
  apiRequest("/meetings", "POST", form, token);

export const updateMeeting = async (id, form, token) =>
  apiRequest(`/meetings/${id}`, "PUT", form, token);

export const deleteMeeting = async (id, token) =>
  apiRequest(`/meetings/${id}`, "DELETE", null, token);
