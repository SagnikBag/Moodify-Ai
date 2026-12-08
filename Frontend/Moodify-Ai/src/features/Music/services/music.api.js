import api from '../../../features/authentication/services/axios'

export const uploadSong = async (formData)=>{
    const response = await api.post('/songs/upload',formData);

    return response.data
}

export const getAllSongs = async ()=>{
    const response = await api.get("/songs");

    return response.data
}