import axiosInstance from "./axiosInstance";

export const getMyCredits = () => axiosInstance.get("/credits/mine");
export const getLeaderboard = () => axiosInstance.get("/credits/leaderboard");