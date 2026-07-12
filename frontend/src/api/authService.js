import apiClient from './apiClient';

const authService = {
  async login(email, password) {
    const response = await apiClient.post('/api/auth/login/', { email, password });
    return response.data; // Expected response: { access, refresh, user: { id, email, name, role } }
  },

  async refresh(refreshToken) {
    const response = await apiClient.post('/api/auth/refresh/', { refresh: refreshToken });
    return response.data; // Expected response: { access }
  },

  async me() {
    const response = await apiClient.get('/api/auth/me/');
    return response.data; // Expected response: { id, email, name, role }
  },
};

export default authService;
