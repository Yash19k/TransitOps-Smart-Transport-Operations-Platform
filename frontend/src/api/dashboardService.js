import apiClient from './apiClient';

const dashboardService = {
  async getDashboardData(filters = {}) {
    const params = {};
    if (filters.vehicle_type) params.vehicle_type = filters.vehicle_type;
    if (filters.status) params.status = filters.status;
    if (filters.region) params.region = filters.region;

    const response = await apiClient.get('/api/dashboard/', { params });
    return response.data;
  },
};

export default dashboardService;
