    import axiosInstance from "./axiosInstance";

export const reverseGeocode = (lat, lng) =>
  axiosInstance.get("/geocode/reverse", { params: { lat, lng } });