import client from './client';

export const getMe = () => client.get('/users/me');
export const getProfile = (id) => client.get(`/users/${id}`);
export const updateProfile = (data) => client.put('/users/me', data);
export const uploadAvatar = (formData) =>
  client.post('/upload/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const getFavorites = (params) => client.get('/users/me/favorites', { params });
export const getUserProjects = (id, params) => client.get(`/users/${id}/projects`, { params });
export const getMentors = (params) => client.get('/users/mentors', { params });
