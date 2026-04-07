import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  timeout: 10000,
});

export const fetchLiveEnvironment = async (url: string, level: string = "Medium") => {
  const response = await api.get(`/fetch?url=${encodeURIComponent(url)}&level=${level}`);
  return response.data;
};

export const sendAction = async (action: any) => {
  const response = await api.post('/step', action);
  return response.data;
};

export const getAgentStatus = async () => {
  const response = await api.get('/status');
  return response.data;
};
