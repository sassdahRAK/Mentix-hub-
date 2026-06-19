import client from './client';

export const register = (data) => client.post('/auth/register', data);
export const login = (data) => client.post('/auth/login', data);
export const logout = () => client.post('/auth/logout');
export const verifyEmail = (data) => client.post('/auth/verify-email', data);
export const forgotPassword = (data) => client.post('/auth/forgot-password', data);
export const resetPassword = (data) => client.post('/auth/reset-password', data);
export const refreshToken = (data) => client.post('/auth/refresh', data);
export const resendEmailOtp = (data) => client.post('/auth/resend-otp', data);
