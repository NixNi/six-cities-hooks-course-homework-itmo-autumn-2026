import axios from 'axios';
import type {AxiosInstance} from 'axios';
import {API_TIMEOUT_MS, DEFAULT_BACKEND_URL} from '../const';
import {getToken} from './token';

const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
export const BACKEND_URL =
  rawApiUrl && rawApiUrl.length > 0 ? rawApiUrl : DEFAULT_BACKEND_URL;

const MIN_JITTER_DELAY_MS = 200;
const MAX_JITTER_DELAY_MS = 1200;

export function createAPI(): AxiosInstance {
  const api = axios.create({
    baseURL: BACKEND_URL,
    timeout: API_TIMEOUT_MS,
  });

  api.interceptors.request.use((config) => {
    const token = getToken();

    if (token) {
      config.headers['X-Token'] = token;
    }

    return config;
  });

  if (import.meta.env.DEV && import.meta.env.VITE_API_JITTER === '1') {
    api.interceptors.response.use(
      (response) =>
        new Promise((resolve) => {
          const delayMs =
            MIN_JITTER_DELAY_MS +
            Math.floor(Math.random() * (MAX_JITTER_DELAY_MS - MIN_JITTER_DELAY_MS));
          window.setTimeout(() => {
            resolve(response);
          }, delayMs);
        }),
    );
  }

  return api;
}
