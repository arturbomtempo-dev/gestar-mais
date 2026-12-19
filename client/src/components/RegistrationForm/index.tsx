'use client';
import type { UserType } from '@/types/user-type';
import { getInputsData } from '@/components/RegistrationForm/registerInputsData';
import { ImageUpload } from '@/components/ImageUpload';
import { RegistrationStepper } from '@/components/RegistrationStepper';
import { useAuth } from '@/hooks/use-auth';
import { registerDefaultValues, getValidationSchema } from '@/validations/registerFormValidations';
import {
    step1NurseValidation,
    step1PatientValidation,
    step2Validation,
    step3Validation,
} from '@/validations/stepValidations';
import { CalendarIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaArrowLeftLong } from 'react-icons/fa6';
import { toast } from 'sonner';
import { z } from 'zod';
import { api, fetchAddressByCep } from '../../lib/axios';
import { PasswordInput } from '../PasswordInput';
import { Button } from '../ui/button';
import { Calendar } from '../ui/calendar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { Input } from '../ui/input';
import { MaskedInput } from '../ui/masked-input';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';

const createLocalDate = (dateString: string): Date => {
    const date = new Date(dateString + 'T00:00:00');
    return date;
};
type RegistrationFormProps = {
    userType: UserType;
};

export function RegistrationForm({ userType }: RegistrationFormProps) {
    const [currentStep, setCurrentStep] = useState(0);
    const totalSteps = 3;
    const isLastStep = currentStep === totalSteps - 1;
    const canGoPrevious = currentStep > 0;
    const [profileImage, setProfileImage] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isCepLoading, setIsCepLoading] = useState(false);

    const router = useRouter();

    const { user } = useAuth();

    const isNurseCreatingPatient = !!user && user.role === 'NURSE' && userType === 'PATIENT';

    const validationSchema = getValidationSchema(userType, isNurseCreatingPatient);

    const defaultValues = { ...registerDefaultValues } as Record<string, unknown>;
    if (isNurseCreatingPatient) {
        delete defaultValues.password;
        delete defaultValues.confirmPassword;
    }

    const form = useForm<Record<string, unknown>>({
        defaultValues,
        mode: 'onChange',
    });

    useEffect(() => {
        form.clearErrors();
    }, [currentStep, form]);

    const getMask = (fieldName: string): string | null => {
        if (fieldName === 'cpf') return '000.000.000-00';
        if (fieldName === 'phone') return '(00) 00000-0000';
        if (fieldName === 'cep') return '00000-000';
        return null;
    };

    const cleanValue = (value: string): string => {
        return value.replace(/\D/g, '');
    };

    const validateCorenInput = (value: string): string => {
        let cleanedValue = value.toUpperCase();

        if (!cleanedValue.startsWith('COREN-')) {
            if (cleanedValue === '' || cleanedValue.startsWith('C')) {
                cleanedValue = 'COREN-';
            } else {
                cleanedValue = 'COREN-' + cleanedValue;
            }
        }

        const afterCoren = cleanedValue.substring(6);
        if (afterCoren.length === 0) {
            return 'COREN-';
        }

        if (!afterCoren.includes('-')) {
            let letters = '';
            let numbers = '';

            for (const char of afterCoren) {
                if (/[A-Z]/.test(char) && letters.length < 2) {
                    letters += char;
                } else if (/\d/.test(char) && numbers.length < 5) {
                    numbers += char;
                }
            }

            let result = 'COREN-' + letters;

            if (letters.length === 2 && numbers.length > 0) {
                result += '-' + numbers;
            } else if (letters.length === 2 && afterCoren.length > 2) {
                result += '-';
                const remainingChars = afterCoren.substring(2);
                const extractedNumbers = remainingChars.replace(/\D/g, '').substring(0, 5);
                result += extractedNumbers;
            }

            return result;
        } else {
            const parts = afterCoren.split('-');
            let stateCode = parts[0] || '';
            let numbers = parts[1] || '';

            stateCode = stateCode.replace(/[^A-Z]/g, '').substring(0, 2);

            numbers = numbers.replace(/\D/g, '').substring(0, 5);

            let result = 'COREN-' + stateCode;
            if (stateCode.length > 0) {
                result += '-' + numbers;
            }

            return result;
        }
    };

    const handleFormSubmit = async (data: Record<string, unknown>) => {
        if (isLastStep) {
            if (isLoading) return;
            try {
                setIsLoading(true);

                const formValues = form.getValues();
                const dataToValidate = {
                    ...data,
                    password: formValues.password || data.password,
                    confirmPassword: formValues.confirmPassword || data.confirmPassword,
                };
                const validationResult = validationSchema.safeParse(dataToValidate);
                if (!validationResult.success) {
                    validationResult.error.issues.forEach((issue: z.ZodIssue) => {
                        if (issue.path.length > 0) {
                            const fieldName = String(issue.path[0]);
                            form.setError(fieldName as string, {
                                type: 'manual',
                                message: issue.message,
                            });
                        }
                    });
                    setIsLoading(false);
                    return;
                }

                const userData = {
                    name: data.name as string,
                    cpf: cleanValue(data.cpf as string),
                    email: data.email as string,
                    phone: cleanValue(data.phone as string),
                    cep: cleanValue(data.cep as string),
                    street: data.street as string,
                    number: data.number as string,
                    complement: (data.complement as string) || undefined,
                    neighborhood: data.neighborhood as string,
                    city: data.city as string,
                    password: data.password as string,
                    bio: undefined,
                    role: userType,
                    ...('birthDate' in data && data.birthDate
                        ? { birthDate: data.birthDate as string }
                        : {}),
                    ...('coren' in data && data.coren ? { coren: data.coren as string } : {}),
                };

                const formData = new FormData();
                Object.entries(userData).forEach(([key, value]) => {
                    if (value !== undefined && value !== null) {
                        formData.append(key, value.toString());
                    }
                });
                if (profileImage) {
                    formData.append('image', profileImage);
                }

                const url = isNurseCreatingPatient ? '/users/nurses/patients' : '/users';

                await api.post(url, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                    withCredentials: true,
                });
                toast.success('Cadastro realizado com sucesso!', {
                    description: 'Agora você pode fazer login no sistema.',
                });
                router.push('/login');
                return;
            } catch (error: unknown) {
                const err = error as { response?: { data?: { message?: string } } };
                if (err.response?.data?.message) {
                    alert(`Erro: ${err.response.data.message}`);
                } else {
                    alert('Erro inesperado. Tente novamente.');
                }
                setIsLoading(false);
            }
        } else {
            const isStepValid = await validateCurrentStep(data);
            if (isStepValid) {
                setCurrentStep((prev) => prev + 1);
            }
        }
    };

    const validateCurrentStep = async (data: Record<string, unknown>) => {
        form.clearErrors();

        try {
            if (currentStep === 0) {
                if (userType === 'PATIENT') {
                    step1PatientValidation.parse(data);
                } else {
                    step1NurseValidation.parse(data);
                }
            } else if (currentStep === 1) {
                step2Validation.parse(data);
            } else if (currentStep === 2) {
                step3Validation.parse(data);
            }
            return true;
        } catch (error) {
            if (error instanceof z.ZodError) {
                error.issues.forEach((issue: z.ZodIssue) => {
                    if (issue.path.length > 0) {
                        const fieldName = String(issue.path[0]);
                        form.setError(fieldName as string, {
                            type: 'manual',
                            message: issue.message,
                        });
                    }
                });
            }
            return false;
        }
    };

    const handlePreviousStep = () => {
        if (canGoPrevious) {
            setCurrentStep((prev) => prev - 1);
        }
    };

    const inputsData = getInputsData(userType);
    const stepperTitle =
        userType === 'PATIENT' ? 'Cadastrar paciente' : 'Cadastrar enfermeira obstetra';

    const handleImageChange = (file: File | null) => {
        setProfileImage(file);
    };

    const handleCepBlur = async (cep: string) => {
        if (!cep || cep.length !== 8) return;

        setIsCepLoading(true);
        try {
            const addressData = await fetchAddressByCep(cep);

            if (addressData) {
                form.setValue('street', addressData.logradouro);
                form.setValue('neighborhood', addressData.bairro);
                form.setValue('city', addressData.localidade);

                form.clearErrors('street');
                form.clearErrors('neighborhood');
                form.clearErrors('city');
            }
        } finally {
            setIsCepLoading(false);
        }
    };

    return (
        <div>
            <ImageUpload onChange={handleImageChange} />
            <div className="mt-2 mb-2 flex">
                <button
                    className="px-0 py-0 bg-transparent hover:bg-transparent flex cursor-pointer items-center gap-2 text-sm group"
                    type="button"
                    onClick={handlePreviousStep}
                    disabled={!canGoPrevious}
                    hidden={!canGoPrevious}
                >
                    <FaArrowLeftLong className="transition-transform duration-300 ease-out group-hover:-translate-x-1" />
                    <span className="border-b-2 border-transparent transition-colors duration-300 ease-out group-hover:border-black">
                        Voltar
                    </span>
                </button>
            </div>

            <RegistrationStepper
                title={stepperTitle}
                currentStep={currentStep}
                userType={userType}
            />
            <Form {...form}>
                <form
                    className="mt-5 flex min-h-[200px] flex-col justify-between"
                    onSubmit={form.handleSubmit(handleFormSubmit)}
                >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {inputsData[currentStep]?.inputs.map((input) => (
                            <FormField
                                key={input.name}
                                control={form.control}
                                name={input.name}
                                render={({ field }) => {
                                    const mask = getMask(input.name);

                                    return (
                                        <FormItem className="gap-1">
                                            <FormLabel className="text-text-strong text-sm font-medium">
                                                {input.label}
                                                {input.name === 'cep' && isCepLoading && (
                                                    <span className="ml-2 text-xs text-gray-500">
                                                        Buscando...
                                                    </span>
                                                )}
                                            </FormLabel>
                                            <FormControl>
                                                {input.name === 'birthDate' ? (
                                                    <div className="relative">
                                                        <Input
                                                            type="date"
                                                            placeholder={input.placeholder}
                                                            className="w-full bg-white py-5 font-semibold [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                                                            {...field}
                                                            value={(field.value as string) || ''}
                                                            min="1900-01-01"
                                                            max={
                                                                new Date()
                                                                    .toISOString()
                                                                    .split('T')[0]
                                                            }
                                                            onChange={(e) => {
                                                                let value = e.target.value;
                                                                if (value.length > 10) {
                                                                    value = value.slice(0, 10);
                                                                }
                                                                if (value && value.length === 10) {
                                                                    const year =
                                                                        value.split('-')[0];
                                                                    if (year.length > 4) {
                                                                        value =
                                                                            value.slice(0, 4) +
                                                                            value.slice(6);
                                                                    }
                                                                }
                                                                field.onChange(value);
                                                            }}
                                                        />
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                                                                >
                                                                    <CalendarIcon className="h-4 w-4" />
                                                                </Button>
                                                            </PopoverTrigger>
                                                            <PopoverContent
                                                                className="w-auto p-0"
                                                                align="center"
                                                            >
                                                                <Calendar
                                                                    mode="single"
                                                                    selected={
                                                                        field.value
                                                                            ? createLocalDate(
                                                                                  field.value as string
                                                                              )
                                                                            : undefined
                                                                    }
                                                                    onSelect={(date) => {
                                                                        if (date) {
                                                                            const year =
                                                                                date.getFullYear();
                                                                            const month = String(
                                                                                date.getMonth() + 1
                                                                            ).padStart(2, '0');
                                                                            const day = String(
                                                                                date.getDate()
                                                                            ).padStart(2, '0');
                                                                            const localDateString = `${year}-${month}-${day}`;
                                                                            field.onChange(
                                                                                localDateString
                                                                            );
                                                                        }
                                                                    }}
                                                                    disabled={(date) =>
                                                                        date > new Date() ||
                                                                        date <
                                                                            new Date('1900-01-01')
                                                                    }
                                                                    captionLayout="dropdown"
                                                                    fixedWeeks
                                                                />
                                                            </PopoverContent>
                                                        </Popover>
                                                    </div>
                                                ) : mask ? (
                                                    <MaskedInput
                                                        mask={mask}
                                                        type={input.type}
                                                        placeholder={input.placeholder}
                                                        {...field}
                                                        value={(field.value as string) || ''}
                                                        onChange={(e) => {
                                                            const cleanedValue = cleanValue(
                                                                e.target.value
                                                            );
                                                            field.onChange(cleanedValue);
                                                        }}
                                                        onBlur={(e) => {
                                                            field.onBlur();

                                                            if (input.name === 'cep') {
                                                                const cleanedCep = cleanValue(
                                                                    e.target.value
                                                                );
                                                                handleCepBlur(cleanedCep);
                                                            }
                                                        }}
                                                    />
                                                ) : (
                                                    <Input
                                                        type={input.type}
                                                        placeholder={input.placeholder}
                                                        className="w-full bg-white py-5 font-semibold"
                                                        {...field}
                                                        value={(field.value as string) || ''}
                                                        onFocus={(e) => {
                                                            if (
                                                                input.name === 'coren' &&
                                                                (!e.target.value ||
                                                                    e.target.value === '')
                                                            ) {
                                                                const initialValue = 'COREN-';
                                                                field.onChange(initialValue);
                                                                setTimeout(() => {
                                                                    e.target.setSelectionRange(
                                                                        initialValue.length,
                                                                        initialValue.length
                                                                    );
                                                                }, 0);
                                                            }
                                                        }}
                                                        onChange={(e) => {
                                                            let value = e.target.value;
                                                            const previousValue =
                                                                (field.value as string) || '';

                                                            if (input.name === 'coren') {
                                                                value = validateCorenInput(
                                                                    e.target.value
                                                                );

                                                                if (
                                                                    previousValue.length <
                                                                        value.length &&
                                                                    value.endsWith('-') &&
                                                                    !previousValue.endsWith('-') &&
                                                                    value.match(/COREN-[A-Z]{2}-$/)
                                                                ) {
                                                                    setTimeout(() => {
                                                                        e.target.setSelectionRange(
                                                                            value.length,
                                                                            value.length
                                                                        );
                                                                    }, 0);
                                                                }
                                                            }

                                                            field.onChange(value);
                                                        }}
                                                    />
                                                )}
                                            </FormControl>
                                            <FormMessage className="mt-1 min-h-[14px] text-[10px] leading-tight" />
                                        </FormItem>
                                    );
                                }}
                            />
                        ))}
                        {isLastStep && (
                            <>
                                {!isNurseCreatingPatient && (
                                    <FormField
                                        control={form.control}
                                        name="senha"
                                        render={({ field }) => (
                                            <FormItem className="gap-1">
                                                <FormLabel className="text-text-strong text-sm font-medium">
                                                    Senha
                                                </FormLabel>
                                                <FormControl>
                                                    <PasswordInput
                                                        placeholder="Digite sua senha"
                                                        className="w-full bg-white py-5 font-semibold"
                                                        {...field}
                                                        value={(field.value as string) || ''}
                                                    />
                                                </FormControl>
                                                <FormMessage className="mt-1 min-h-[14px] text-[10px] leading-tight" />
                                            </FormItem>
                                        )}
                                    />
                                )}
                                {!isNurseCreatingPatient && (
                                    <FormField
                                        control={form.control}
                                        name="confirmarSenha"
                                        render={({ field }) => (
                                            <FormItem className="gap-1">
                                                <FormLabel className="text-text-strong text-sm font-medium">
                                                    Confirmar Senha
                                                </FormLabel>
                                                <FormControl>
                                                    <PasswordInput
                                                        placeholder="Confirme sua senha"
                                                        className="w-full bg-white py-5 font-semibold"
                                                        {...field}
                                                        value={(field.value as string) || ''}
                                                    />
                                                </FormControl>
                                                <FormMessage className="mt-1 min-h-[14px] text-[10px] leading-tight" />
                                            </FormItem>
                                        )}
                                    />
                                )}
                            </>
                        )}
                    </div>
                    <div className="mt-4">
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className={`next-button bg-primary hover:bg-hover w-full cursor-pointer rounded-md px-4 py-6 text-lg font-semibold text-white ${isLoading ? 'cursor-not-allowed opacity-50' : ''}`}
                        >
                            {isLoading ? 'Processando...' : isLastStep ? 'Finalizar' : 'Próximo'}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    );
}
