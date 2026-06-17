import client from './client';

export const sendMentorshipRequest = (data) => client.post('/mentorship/requests', data);
export const getIncomingMentorship = (params) => client.get('/mentorship/requests/incoming', { params });
export const getOutgoingMentorship = (params) => client.get('/mentorship/requests/outgoing', { params });
export const getMentorshipById = (id) => client.get(`/mentorship/requests/${id}`);
export const respondMentorship = (id, data) => client.post(`/mentorship/requests/${id}/respond`, data);
