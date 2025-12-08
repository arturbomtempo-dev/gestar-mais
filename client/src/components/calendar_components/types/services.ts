export type Nurse = {
    id: string;
    name: string;
    picturePath: string | null;
};

export type Service = {
    id: string;
    name: string;
    description: string;
    duration: number; // duração em minutos
};

export const NURSES: Nurse[] = [
    {
        id: 'maria',
        name: 'Maria Silva',
        picturePath: null,
    },
    {
        id: 'ana',
        name: 'Ana Santos',
        picturePath: null,
    },
    {
        id: 'juliana',
        name: 'Juliana Lima',
        picturePath: null,
    },
];

export const SERVICES: Service[] = [];
