// services/api.ts
// Centralized Axios instance for SLTB Parcel Backend with Strict Auth Gateways

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ==================== BASE URL CONFIGURATION ====================
const BASE_URL = 'http://178.128.20.115:8081';

const API = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor - Add Auth Token Dynamically
API.interceptors.request.use(
  async (config) => {
    try {
      // Login & Register requests වලට token attach නොකරයි
      if (
        config.url?.includes('/api/auth/login') ||
        config.url?.includes('/api/auth/register')
      ) {
        return config;
      }

      const token = await AsyncStorage.getItem('userToken');

      if (token && token !== 'null' && token !== 'undefined') {
        config.headers.Authorization = `Bearer ${token}`;
      } else {
        delete config.headers.Authorization;
      }
    } catch (error) {
      console.log('❌ Token retrieval error:', error);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ==================== RESPONSE INTERCEPTOR ====================
API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('🚨 API Error Details:', {
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      status: error.response?.status,
      message: error.message,          // <-- වෙනස් කළේ මේ line එක විතරයි
      data: error.response?.data,
    });
    console.log('==============================');
    console.log('❌ Axios Error');
    console.log('URL:', error.config?.baseURL + error.config?.url);
    console.log('Method:', error.config?.method);
    console.log('Status:', error.response?.status);
    console.log('Message:', error.message);
    console.log('Response:', error.response?.data);
    console.log('==============================');


    return Promise.reject(error);
  }
);

export default API;