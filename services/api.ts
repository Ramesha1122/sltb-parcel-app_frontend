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
      // 🎯 1. SECURITY BYPASS ROADMAP:
      // ලොගින් සහ රෙජිස්ටර් පාරවල් වලදී Interceptor එක ක්‍රියාත්මක වීම සම්පූර්ණයෙන්ම වළක්වයි!
      if (config.url?.includes('/api/auth/login') || config.url?.includes('/api/auth/register')) {
        return config; 
      }

      // 🎯 2. STRICT NULL TERMINATOR:
      // AsyncStorage එකෙන් එන සැබෑ ටෝකන් එක කියවීම
      const token = await AsyncStorage.getItem('userToken'); 

      // ටෝකන් එක 'null' (String/Object) හෝ හිස් එකක් නොවී සැබෑ එකක් නම් පමණක් හෙඩර් එකට පූට්ටු කරයි!
      if (token && token !== 'null' && token !== 'undefined') {
        config.headers.Authorization = `Bearer ${token}`;
      } else {
        // සැබෑ ටෝකන් එකක් නොමැති නම් පරණ වැරදි හෙඩර්ස් සියල්ල ක්ලීන් කර දමයි
        delete config.headers.Authorization;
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