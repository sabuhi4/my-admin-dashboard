import axios from 'axios';

export const axiosInstance = axios.create({
    baseURL: import.meta.env.MODE === 'production' ? '/api' : 'http://49.13.136.74:8804/api',
});
