import axiosInstance from "./axiosInstance";

export const getComplaintSummary = (complaintId) =>
  axiosInstance.get(`/ai/summarize/${complaintId}`);

export const sendIntakeMessage = (conversation) =>
  axiosInstance.post("/ai/intake", { conversation });