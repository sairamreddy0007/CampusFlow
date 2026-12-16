import axiosClient from "./axiosClient";

export const adminApi = {
  listAllRequests: (params) => axiosClient.get("/admin/requests", { params }),
  listDepartments: () => axiosClient.get("/admin/departments"),
  listStaff: (departmentId) =>
    axiosClient.get("/admin/staff", {
      params: departmentId ? { department_id: departmentId } : {},
    }),
  reviewRequest: (id, payload) =>
    axiosClient.patch(`/admin/requests/${id}/status`, payload),
  assignRequest: (id, payload) =>
    axiosClient.post(`/admin/requests/${id}/assign`, payload),
  listEscalations: () => axiosClient.get("/admin/escalations"),
  runEscalationCheck: () => axiosClient.post("/admin/escalations/check"),
};
