import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - add auth token
api.interceptors.request.use(
    (config) => {
        const token = Cookies.get('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If 401 and not already retrying
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = Cookies.get('refreshToken');

                if (!refreshToken) {
                    // No refresh token, redirect to login
                    window.location.href = '/login';
                    return Promise.reject(error);
                }

                // Try to refresh token
                const response = await axios.post(`${API_URL}/auth/refresh-token`, {
                    refreshToken,
                });

                const { accessToken } = response.data.data;

                // Save new access token
                Cookies.set('accessToken', accessToken, { expires: 1 / 96 }); // 15 minutes

                // Retry original request
                originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                // Refresh failed, clear tokens and redirect
                Cookies.remove('accessToken');
                Cookies.remove('refreshToken');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    logout: (data) => api.post('/auth/logout', data),
    getCurrentUser: () => api.get('/auth/me'),
};

// Course API
export const courseAPI = {
    getAllCourses: () => api.get('/courses'),
    getEnrolledCourses: () => api.get('/courses/enrolled'),
    getCourseDetails: (courseId) => api.get(`/courses/${courseId}`),
    enrollInCourse: (courseId) => api.post(`/courses/${courseId}/enroll`),
    getSections: (courseId) => api.get(`/courses/${courseId}/sections`),
};

// Video API
export const videoAPI = {
    getVideoProgress: (videoId) => api.get(`/videos/${videoId}`),
    updateVideoProgress: (videoId, currentTime) =>
        api.post(`/videos/${videoId}`, { currentTime }),
    saveVideoProgress: (videoId, currentTime) =>
        api.post(`/videos/${videoId}/save`, { currentTime }),
    markVideoComplete: (videoId) => api.post(`/videos/${videoId}/complete`),
    getCourseProgress: (courseId) => api.get(`/videos/course/${courseId}/progress`),
};

export default api;
