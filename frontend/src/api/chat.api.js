import axiosInstance from "./axiosInstance";

export const getChatHistory = (complaintId) =>
  axiosInstance.get(`/chat/${complaintId}/history`);