import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import translate from '../locales/translate';

const getClient = axios.create({
    baseURL: "https://api-aanzfta.timedoor.web.id/api"
});

getClient.interceptors.request.use(
    async (config) => {
        config.headers.Accept = "application/json"
        return config;
    }, 
    (err) => {
        return Promise.reject(err);
    }
);

getClient.interceptors.request.use(request => {
    console.log('Starting Request:', JSON.stringify(request, null, 2))
    return request
  })
  
getClient.interceptors.response.use(response => {
    console.log('Response:', JSON.stringify(response.data, null, 2))
    return response
  })

export const post = async (route, body) => {
    try {
        const response = await getClient.post(route, body)
        return response.data
    } catch (err) {
        getErrorMessage(err)
    }
}

export const get = async (route, body) => {
    try {
        const response = await getClient.get(route, { params: body })
        return response.data
    } catch (err) {
        getErrorMessage(err)
    }
}

export const getErrorMessage = (err) => {
    if (err?.response) {
        const errorData = err.response.data || {};
        const errorMessage = errorData?.error?.errors?.[0]?.message
            || errorData?.message
            || err.message
            || translate('internal_server_error');
        switch (errorMessage) {
            case "Unauthenticated":
                throw Error("Data Anda Belum Terdaftar");
            case "The email has already been taken.":
                throw Error("Email yang anda gunakan telah terdaftar");
            case "The phone has already been taken.":
                throw Error("Nomor Handphone yang anda gunakan telah terdaftar");
            case "Unauthenticated.":
                throw Error("Anda Tidak Memiliki Akses, Silahkan Login Ulang");
            case "Wrong password":
                throw Error("Kata Sandi Lama Salah. Pastikan Kata Sandi Lama Anda Benar");
            case "Password anda salah":
                throw Error("Kata Sandi Anda Salah");
            case "":
                throw Error(errorData.error.title);
            default:
                throw Error(errorMessage);
        }
    } else if (err.message === "Network Error") {
        throw new Error(translate('network_error'));
    } else {
        throw new Error(translate('internal_server_error'))
    }
};