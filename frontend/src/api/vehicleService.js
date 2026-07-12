import apiClient from './apiClient';

const vehicleService = {
  async list(filters = {}) {
    const params = {};
    if (filters.type) params.type = filters.type;
    if (filters.status) params.status = filters.status;
    if (filters.registration_number) params.registration_number = filters.registration_number;

    const response = await apiClient.get('/api/vehicles/', { params });
    return response.data;
  },

  async get(id) {
    const response = await apiClient.get(`/api/vehicles/${id}/`);
    return response.data;
  },

  async create(data) {
    const response = await apiClient.post('/api/vehicles/', data);
    return response.data;
  },

  async update(id, data) {
    const response = await apiClient.patch(`/api/vehicles/${id}/`, data);
    return response.data;
  },

  async delete(id) {
    const response = await apiClient.delete(`/api/vehicles/${id}/`);
    return response.data;
  },
};

export default vehicleService;
