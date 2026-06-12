import axios from 'axios';
import { Product, Order, User, ApiResponse } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const productApi = {
    getProducts: (params?: Record<string, any>) => api.get<ApiResponse<Product[]>>('/products', { params }).then(res => res.data),
    getProduct: (id: string) => api.get<ApiResponse<Product>>(`/products/${id}`).then(res => res.data),
    createProduct: (data: Partial<Product>) => api.post<ApiResponse<Product>>('/products', data).then(res => res.data),
    updateProduct: (id: string, data: Partial<Product>) => api.put<ApiResponse<Product>>(`/products/${id}`, data).then(res => res.data),
    uploadPhoto: (id: string, formData: FormData) => api.put<ApiResponse<{ data: string }>>(`/products/${id}/photo`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data),
    deleteProduct: (id: string) => api.delete<ApiResponse<{}>>(`/products/${id}`).then(res => res.data),
};

export const authApi = {
    login: (data: any) => api.post<ApiResponse<{ token: string }>>('/auth/login', data).then(res => res.data),
    register: (data: any) => api.post<ApiResponse<{ token: string }>>('/auth/register', data).then(res => res.data),
    getMe: () => api.get<ApiResponse<User>>('/auth/me').then(res => res.data),
    logout: () => api.get<ApiResponse<{}>>('/auth/logout').then(res => res.data),
};

export const orderApi = {
    createOrder: (data: Partial<Order>) => api.post<ApiResponse<Order>>('/orders', data).then(res => res.data),
    getMyOrders: () => api.get<ApiResponse<Order[]>>('/orders/myorders').then(res => res.data),
    getOrders: (params?: Record<string, any>) => api.get<ApiResponse<Order[]>>('/orders', { params }).then(res => res.data),
    getOrder: (id: string) => api.get<ApiResponse<Order>>(`/orders/${id}`).then(res => res.data),
    updateOrderStatus: (id: string, status: string) => api.put<ApiResponse<Order>>(`/orders/${id}/status`, { status }).then(res => res.data),
    deliverOrder: (id: string) => api.put<ApiResponse<Order>>(`/orders/${id}/deliver`).then(res => res.data),
    initiatePaynow: (id: string, data: any) => api.post<{ success: boolean; redirectUrl?: string; instructions?: string }>(`/orders/${id}/paynow`, data).then(res => res.data),
};

export const userApi = {
    getUsers: (params?: Record<string, any>) => api.get<ApiResponse<User[]>>('/users', { params }).then(res => res.data),
    getUser: (id: string) => api.get<ApiResponse<User>>(`/users/${id}`).then(res => res.data),
    createUser: (data: Partial<User>) => api.post<ApiResponse<User>>('/users', data).then(res => res.data),
    updateUser: (id: string, data: Partial<User>) => api.put<ApiResponse<User>>(`/users/${id}`, data).then(res => res.data),
    deleteUser: (id: string) => api.delete<ApiResponse<{}>>(`/users/${id}`).then(res => res.data),
};

export default api;
