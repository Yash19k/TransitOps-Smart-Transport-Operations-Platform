import apiClient from './apiClient';

const tripService = {
  async list() {
    const response = await apiClient.get('/api/trips/');
    return response.data;
  },

  async get(id) {
    const response = await apiClient.get(`/api/trips/${id}/`);
    return response.data;
  },

  async create(data) {
    const response = await apiClient.post('/api/trips/', data);
    return response.data;
  },

  async update(id, data) {
    const response = await apiClient.patch(`/api/trips/${id}/`, data);
    return response.data;
  },

  async dispatch(id) {
    const response = await apiClient.post(`/api/trips/${id}/dispatch/`);
    return response.data;
  },

  async complete(id, finalOdometer, fuelConsumed) {
    const response = await apiClient.post(`/api/trips/${id}/complete/`, {
      final_odometer: finalOdometer,
      fuel_consumed: fuelConsumed,
    });
    return response.data;
  },

  async cancel(id) {
    const response = await apiClient.post(`/api/trips/${id}/cancel/`);
    return response.data;
  },

  async getAvailableVehicles() {
    const response = await apiClient.get('/api/vehicles/available/');
    return response.data;
  },

  async getAvailableDrivers() {
    const response = await apiClient.get('/api/drivers/available/');
    return response.data;
  },
};

export default tripService;
