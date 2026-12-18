import api from './client';

export const imageUrl = (id) => api.defaults.baseURL + '/images/' + id;

export async function uploadImage(blob) {
  const data = new FormData();
  data.append('file', blob, 'image');
  const res = await api.post('/images', data);
  return res.data.id;
}