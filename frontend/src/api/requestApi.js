import axiosClient from "./axiosClient";

export const requestApi = {
  getCategories: () => axiosClient.get("/requests/categories"),
  listMyRequests: (params) => axiosClient.get("/requests", { params }),
  getRequestById: (id) => axiosClient.get(`/requests/${id}`),
  createRequest: (formData) =>
    axiosClient.post("/requests", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  previewPriority: (payload) => axiosClient.post("/requests/preview-priority", payload),
  appealRequest: (id, reason) =>
    axiosClient.post(`/requests/${id}/appeal`, { reason }),
  addComment: (id, body, isInternal = false) =>
    axiosClient.post(`/requests/${id}/comments`, { body, is_internal: isInternal }),
  downloadAttachmentUrl: (id) =>
    `${axiosClient.defaults.baseURL}/requests/${id}/attachment`,
};
