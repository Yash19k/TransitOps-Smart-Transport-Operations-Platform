import apiClient from './apiClient';

const analyticsService = {
  async getAnalytics() {
    const response = await apiClient.get('/api/analytics/');
    return response.data;
  },

  async exportCSV() {
    const response = await apiClient.get('/api/analytics/export/csv/', {
      responseType: 'blob',
    });
    return response.data;
  },
};

export default analyticsService;
