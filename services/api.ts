// services/api.ts
// Centralized Axios instance for SLTB Parcel Backend

import axios from 'axios'; 
import AsyncStorage from '@react-native-async-storage/async-storage';

// ==================== BASE URL CONFIGURATION ====================
const BASE_URL = 'http://192.168.43.19:5000';   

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
      // 🎯 FIXED: AsyncStorage එකේ සැබෑ නම වන 'userToken' ලෙස නිවැරදි කරන ලදී!
      const token = await AsyncStorage.getItem('userToken'); 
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