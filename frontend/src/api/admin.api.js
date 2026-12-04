import axiosInstance from "./axiosInstance";

export const getDisputes = () => axiosInstance.get("/admin/disputes");
export const getStuckComplaints = () => axiosInstance.get("/admin/stuck");
export const decideDispute = (id, decision, notes) =>
  axiosInstance.patch(`/admin/disputes/${id}/decision`, { decision, notes });
export const reassignComplaint = (id, departmentId, notes) =>
  axiosInstance.patch(`/admin/complaints/${id}/reassign`, { departmentId, notes });