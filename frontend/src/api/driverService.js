import apiClient from './apiClient';

const driverService = {
  async list(filters = {}) {
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.license_category) params.license_category = filters.license_category;
    if (filters.search) params.search = filters.search;

    const response = await apiClient.get('/api/drivers/', { params });
    return response.data;
  },

  async get(id) {
    const response = await apiClient.get(`/api/drivers/${id}/`);
    return response.data;
  },

  async create(data) {
    const response = await apiClient.post('/api/drivers/', data);
    return response.data;
  },

  async update(id, data) {
    const response = await apiClient.patch(`/api/drivers/${id}/`, data);
    return response.data;
  },

  async delete(id) {
    const response = await apiClient.delete(`/api/drivers/${id}/`);
    return response.data;
  },
};

export default driverService;
