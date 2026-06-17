import client from './client';

export const sendCollabRequest = (data) => client.post('/collaboration/requests', data);
export const getIncomingCollab = (params) => client.get('/collaboration/requests/incoming', { params });
export const getOutgoingCollab = (params) => client.get('/collaboration/requests/outgoing', { params });
export const getCollabById = (id) => client.get(`/collaboration/requests/${id}`);
export const respondCollab = (id, data) => client.post(`/collaboration/requests/${id}/respond`, data);
