export interface AxiosErrorType {
    response?: {
        status?: number;
        data?: {
            message?: string | string[];
            [key: string]: unknown;
        };
    };
    message?: string;
}

export function asAxiosError(error: unknown): AxiosErrorType {
    return error as AxiosErrorType;
}
