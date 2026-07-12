import apiClient from './apiClient';

const financeService = {
  async listFuelLogs() {
    const response = await apiClient.get('/api/fuel-logs/');
    return response.data;
  },

  async createFuelLog(data) {
    const response = await apiClient.post('/api/fuel-logs/', data);
    return response.data;
  },

  async listExpenses() {
    const response = await apiClient.get('/api/expenses/');
    return response.data;
  },

  async createExpense(data) {
    const response = await apiClient.post('/api/expenses/', data);
    return response.data;
  },

  async getOperationalCosts() {
    const response = await apiClient.get('/api/finance/operational-cost/');
    return response.data;
  },
};

export default financeService;
