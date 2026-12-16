import api from "../../../features/authentication/services/axios";

export const uploadSong = async (formData) => {
  const response = await api.post("/songs/upload", formData);
  return response.data;
};

export const getAllSongs = async () => {
  const response = await api.get("/songs");
  return response.data;
};

export const deleteSong = async (songId) => {
  const response = await api.delete(`/songs/${songId}`);
  return response.data;
};

export const updateSong = async (songId, data) => {
  const response = await api.patch(`/songs/${songId}`, data);
  return response.data;
};
