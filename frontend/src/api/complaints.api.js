import axiosInstance from "./axiosInstance";

export const createComplaint = (data) => axiosInstance.post("/complaints", data);
export const getMyComplaints = () => axiosInstance.get("/complaints/mine");
export const getDepartmentComplaints = () => axiosInstance.get("/complaints/department");
export const getComplaintById = (id) => axiosInstance.get(`/complaints/${id}`);
export const updateComplaintStatus = (id, status) =>
  axiosInstance.patch(`/complaints/${id}/status`, { status });
export const submitResolutionProof = (id, data) =>
  axiosInstance.patch(`/complaints/${id}/resolve`, data);
export const confirmResolution = (id, data) =>
  axiosInstance.patch(`/complaints/${id}/confirm`, data);
export const disputeResolution = (id, reason) =>
  axiosInstance.patch(`/complaints/${id}/dispute`, { reason });