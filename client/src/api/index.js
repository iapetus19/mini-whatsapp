import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
});

export const getUsers = () => api.get('/users');
export const getUserById = (id) => api.get(`/users/${id}`);

export const getConversation = (user1, user2) => api.get(`/messages/${user1}/${user2}`);
export const sendMessage = (data) => api.post('/messages', data);
export const updateMessageStatus = (id, status) => api.patch(`/messages/${id}/status`, { status });
export const deleteMessage = (id) => api.delete(`/messages/${id}`);
export const getChatHistory = () => api.get('/messages/history');

export const getGroups = () => api.get('/groups');
export const createGroup = (data) => api.post('/groups', data);
export const getGroupFeed = (id) => api.get(`/groups/${id}/feed`);
export const getGroupMembers = (id) => api.get(`/groups/${id}/members`);
export const sendGroupMessage = (id, data) => api.post(`/groups/${id}/messages`, data);
export const addGroupMember = (id, data) => api.post(`/groups/${id}/members`, data);