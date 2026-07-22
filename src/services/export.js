import { get } from "./baseApi";
import RNFetchBlob from 'rn-fetch-blob'


export const exportExcel = async (query) => {
    try {
        const response = await get('/v1/export/excel', query)

        let dirs = RNFetchBlob.fs.dirs

        const fileName = `aanzfta-${query.hs_code}-${Date.now()}.xls`
        const fileResponse = await RNFetchBlob
            .config({
                // add this option that makes response data to be stored as a file,
                // this is much more performant.
                // fileCache : true,
                path: dirs.DownloadDir + `/${fileName}`
            })
            .fetch('GET', response.data.url, {
                //some headers ..
            })
        return {
            fileName: fileName
        }
    } catch (err) {
        throw (err.message)
    }
}

export const exportEmail = async (query) => {
    try {
        const response = await get('/v1/export/email', query)
        return response.data
    } catch (err) {
        throw (err.message)
    }
} 