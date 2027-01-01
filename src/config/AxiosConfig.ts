import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:8085/api',
  // longer than the 30s the backend waits for the database before failing
  timeout: 40000,
});

export default axiosInstance;
