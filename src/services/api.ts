import axios from 'axios';

const API_URL = 'https://14.design.htmlacademy.pro/six-cities';
const API_TIMEOUT = 5000;

export function createApi() {
  return axios.create({baseURL: API_URL, timeout: API_TIMEOUT});
}
