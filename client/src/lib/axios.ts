import axios from 'axios';
import { toast } from 'sonner';

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
    timeout: 10000,
    headers: { Accept: 'application/json' },
});

let isRedirecting = false;

api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = sessionStorage.getItem('access_token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            if (typeof window !== 'undefined') {
                const hasToken = sessionStorage.getItem('access_token');

                if (hasToken && !window.location.pathname.startsWith('/login') && !isRedirecting) {
                    isRedirecting = true;

                    toast.error('Sua sessão expirou. Por favor, faça login novamente.');

                    sessionStorage.removeItem('access_token');
                    sessionStorage.removeItem('user');

                    setTimeout(() => {
                        isRedirecting = false;
                        window.location.href = '/login';
                    }, 1500);
                }
            }
        }

        return Promise.reject(error);
    }
);

export const viaCepApi = axios.create({
    baseURL: 'https://viacep.com.br/ws',
    timeout: 5000,
    headers: { Accept: 'application/json' },
});

export interface ViaCepResponse {
    cep: string;
    logradouro: string;
    complemento: string;
    bairro: string;
    localidade: string;
    uf: string;
    ibge: string;
    gia: string;
    ddd: string;
    siafi: string;
    erro?: boolean;
}

export const fetchAddressByCep = async (cep: string): Promise<ViaCepResponse | null> => {
    try {
        const cleanCep = cep.replace(/\D/g, '');

        if (cleanCep.length !== 8) {
            return null;
        }

        const response = await viaCepApi.get<ViaCepResponse>(`/${cleanCep}/json/`);

        if (response.data.erro) {
            return null;
        }

        return response.data;
    } catch {
        return null;
    }
};
