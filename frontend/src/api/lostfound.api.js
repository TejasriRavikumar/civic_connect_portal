import axiosInstance from "./axiosInstance";

export const postItem = (data) => axiosInstance.post("/lostfound", data);
export const listItems = (params) => axiosInstance.get("/lostfound", { params });
export const submitClaim = (itemId, data) => axiosInstance.post(`/lostfound/${itemId}/claim`, data);
export const decideClaim = (claimId, decision) =>
  axiosInstance.patch(`/lostfound/claims/${claimId}/decision`, { decision });
export const getExchangeDetails = (claimId) =>
  axiosInstance.get(`/lostfound/claims/${claimId}/exchange-details`);
export const getItemById = (itemId) => axiosInstance.get(`/lostfound/${itemId}`);