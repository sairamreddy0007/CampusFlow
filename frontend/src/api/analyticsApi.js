import axiosClient from "./axiosClient";

export const analyticsApi = {
  getOverview: () => axiosClient.get("/analytics/overview"),
};
