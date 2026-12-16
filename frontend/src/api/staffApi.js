import axiosClient from "./axiosClient";

export const staffApi = {
  listAssignedRequests: (params) => axiosClient.get("/staff/requests", { params }),
  updateProgress: (id, payload) =>
    axiosClient.patch(`/staff/requests/${id}/status`, payload),
};
