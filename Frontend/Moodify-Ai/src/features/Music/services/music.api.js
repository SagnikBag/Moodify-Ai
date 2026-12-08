import api from '../../../features/authentication/services/axios'

export const uploadSong = async (formData)=>{
    const response = await api.post('/songs/upload',formData);

    return response.data
}