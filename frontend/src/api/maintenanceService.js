import apiClient from './apiClient';

const maintenanceService = {
  async list() {
    const response = await apiClient.get('/api/maintenance/');
    return response.data;
  },

  async get(id) {
    const response = await apiClient.get(`/api/maintenance/${id}/`);
    return response.data;
  },

  async create(data) {
    const response = await apiClient.post('/api/maintenance/', data);
    return response.data;
  },

  async close(id) {
    const response = await apiClient.post(`/api/maintenance/${id}/close/`);
    return response.data;
  },
};

export default maintenanceService;
