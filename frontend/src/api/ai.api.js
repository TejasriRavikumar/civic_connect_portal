import axiosInstance from "./axiosInstance";

export const getComplaintSummary = (complaintId) =>
  axiosInstance.get(`/ai/summarize/${complaintId}`);