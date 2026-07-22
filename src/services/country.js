import { get } from '../services/baseApi'

export const getCountry = async (query) => {
    try {
        const data = await get('v1/countries', query)   
        return data.data
    } catch (err) {
        throw Error(err.message)
    }
}