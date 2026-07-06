import axios from 'axios';
import { notifications } from '@mantine/notifications';
import i18n from '../i18n';

// Üretim ortamında (production) VITE_API_URL boş ise mevcut domainin /api kısmını kullan
const baseURL = import.meta.env.VITE_API_URL || 
  (import.meta.env.PROD ? '/api' : 'https://localhost:7188/api');

const api = axios.create({
  baseURL,
});

// Her istekte token'ı otomatik ekle
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Hataları yakala ve genel hata bildirimlerini tetikle
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    if (!error.response) {
      // Ağ hatası veya Sunucu Çökmesi
      notifications.show({
        title: i18n.t('api.networkError'),
        message: i18n.t('api.networkErrorDesc'),
        color: 'red',
        autoClose: 6000,
      });
    } else {
      const status = error.response.status;

      if (status === 401) {
        // Oturum süresi dolmuşsa çıkış yaptır
        localStorage.removeItem('token');
        window.location.href = '/login';
      } else if (status === 403) {
        // Yetki hatası
        notifications.show({
          title: i18n.t('api.forbidden'),
          message: i18n.t('api.forbiddenDesc'),
          color: 'orange',
          autoClose: 5000,
        });
      } else if (status === 500) {
        // Sunucu içi hata
        notifications.show({
          title: i18n.t('api.serverError'),
          message: i18n.t('api.serverErrorDesc'),
          color: 'red',
          autoClose: 5000,
        });
      }
    }

    return Promise.reject(error);
  }
);

export default api;
