
import { get } from '../services/baseApi'

export const searchTarrif = async (query) => {
    try {
        const response = await get('v1/tarrif', query)   
        return response.data
    } catch (err) {
        throw Error(err.message)
    }
}

export const getTarrifDetail = async (query) => {
    try {
        const response = await get('v1/tarrif/description/detail', query)   
        return response
    } catch (err) {
        throw Error(err.message)
    }
}