import api from "../api";

export const mapService = {
  create: async (areaData) => {
    const response = await api.post("/api/service-areas", areaData);
    return response.data;
  },

  read: async (params = {}) => {
    const response = await api.get("/api/service-areas", { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/api/service-areas/${id}`);
    return response.data;
  },

  update: async (id, areaData) => {
    const response = await api.put(`/api/service-areas/${id}`, areaData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/api/service-areas/${id}`);
    return response.data;
  },

  checkCoverage: async (lat, lng) => {
    const response = await api.get("/api/service-areas/check", {
      params: { lat, lng },
    });
    return response.data;
  },
};

export default mapService;
