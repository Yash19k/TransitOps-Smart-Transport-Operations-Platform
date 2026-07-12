import apiClient from './apiClient';

const settingsService = {
  async getProfile() {
    const response = await apiClient.get('/api/auth/me/');
    return response.data;
  },

  async updateProfile(data) {
    const response = await apiClient.patch('/api/auth/me/', data);
    return response.data;
  },

  async getRBACMatrix() {
    const response = await apiClient.get('/api/auth/rbac/');
    return response.data;
  },
};

export default settingsService;
