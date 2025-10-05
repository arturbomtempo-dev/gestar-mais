import axios from 'axios'

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
    timeout: 10000,
    headers: { Accept: 'application/json' },
})

api.defaults.withCredentials = true

export const viaCepApi = axios.create({
    baseURL: 'https://viacep.com.br/ws',
    timeout: 5000,
    headers: { Accept: 'application/json' },
})

export interface ViaCepResponse {
    cep: string
    logradouro: string
    complemento: string
    bairro: string
    localidade: string
    uf: string
    ibge: string
    gia: string
    ddd: string
    siafi: string
    erro?: boolean
}

export const fetchAddressByCep = async (cep: string): Promise<ViaCepResponse | null> => {
    try {
        const cleanCep = cep.replace(/\D/g, '')

        if (cleanCep.length !== 8) {
            return null
        }

        const response = await viaCepApi.get<ViaCepResponse>(`/${cleanCep}/json/`)

        if (response.data.erro) {
            return null
        }

        return response.data
    } catch (error) {
        return null
    }
}
