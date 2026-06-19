import client from './client';

export const getProjects = (params) => client.get('/projects', { params });
export const getProjectById = (id) => client.get(`/projects/${id}`);
export const createProject = (data) => client.post('/projects', data);
export const updateProject = (id, data) => client.put(`/projects/${id}`, data);
export const deleteProject = (id) => client.delete(`/projects/${id}`);

export const uploadProjectImage = (id, formData) =>
  client.post(`/upload/project-image/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const uploadProjectFile = (id, formData) =>
  client.post(`/upload/project-file/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const toggleHeart = (id) => client.post(`/projects/${id}/heart`);
export const toggleFavorite = (id) => client.post(`/projects/${id}/favorite`);
export const getComments = (id, params) => client.get(`/projects/${id}/comments`, { params });
export const postComment = (id, data) => client.post(`/projects/${id}/comments`, data);
export const replyComment = (commentId, data) => client.post(`/comments/${commentId}/reply`, data);
export const reportProject = (id, data) => client.post(`/projects/${id}/report`, data);
