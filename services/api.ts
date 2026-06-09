// services/api.ts
// Centralized Axios instance for SLTB Parcel Backend

import axios from 'axios'; 
import AsyncStorage from '@react-native-async-storage/async-storage';

// ==================== BASE URL CONFIGURATION ====================
// 🎯 FIXED: Corrected the format and added your current live IPv4 address properly
const BASE_URL = 'http://192.168.43.19:5000';   

// Alternative options (uncomment when needed):
// const BASE_URL = 'http://10.0.2.2:5000';     // Android Emulator
// const BASE_URL = 'http://localhost:5000';    // iOS Simulator

const API = axios.create({ 
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor - Add Auth Token
API.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('user_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log('❌ Token retrieval error:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor - Better Error Logging
API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('🚨 API Error Details:', {
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
    });
    return Promise.reject(error);
  }
);

export default API;