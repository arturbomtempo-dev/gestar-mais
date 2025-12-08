type StepperCadastroProps = {
    title?: string;
    currentStep: number;
};

export function StepperCadastro({ title, currentStep }: StepperCadastroProps) {
    return (
        <div className={`stepper-container step-${currentStep}`}>
            <div className="mx-auto my-3 max-w-xs md:my-6">
                <div className="flex w-full items-center justify-between px-2">
                    <div className="flex flex-col items-center">
                        <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold select-none md:h-10 md:w-10 md:text-xl ${
                                currentStep >= 0
                                    ? 'bg-primary text-white'
                                    : 'border-primary text-primary border-2 bg-white'
                            }`}
                        >
                            1
                        </div>
                    </div>
                    <div
                        className={`${title === 'Cadastrar paciente' ? 'bg-primary-light' : 'bg-white'} relative h-1 flex-1 overflow-hidden`}
                    >
                        <div
                            className={`progress-bar-1 absolute top-0 left-0 h-full transition-all duration-150 ease-out ${
                                currentStep > 0 ? 'bg-primary w-full' : 'bg-primary w-0'
                            }`}
                        ></div>
                    </div>
                    <div className="flex flex-col items-center">
                        <div
                            className={`step-circle-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold transition-colors duration-200 ease-out select-none md:h-10 md:w-10 md:text-xl ${
                                currentStep > 0
                                    ? 'bg-primary text-white'
                                    : 'border-primary text-primary border-2 bg-white'
                            }`}
                        >
                            2
                        </div>
                    </div>
                    <div
                        className={`${title === 'Cadastrar paciente' ? 'bg-primary-light' : 'bg-white'} relative h-1 flex-1 overflow-hidden`}
                    >
                        <div
                            className={`progress-bar-2 absolute top-0 left-0 h-full transition-all duration-150 ease-out ${
                                currentStep > 1 ? 'bg-primary w-full' : 'bg-primary w-0'
                            }`}
                        ></div>
                    </div>
                    <div className="flex flex-col items-center">
                        <div
                            className={`step-circle-3 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold transition-colors duration-200 ease-in-out select-none md:h-10 md:w-10 md:text-xl ${
                                currentStep > 1
                                    ? 'bg-primary text-white'
                                    : 'border-primary text-primary border-2 bg-white'
                            }`}
                        >
                            3
                        </div>
                    </div>
                </div>
            </div>
            <div>
                <h1
                    className={`${title === 'Cadastrar paciente' ? 'text-text-strong' : 'text-white'} text-2xl font-bold md:text-3xl`}
                >
                    {title}
                </h1>
                <div
                    className={`${title === 'Cadastrar paciente' ? 'bg-primary' : 'bg-white'} mx-auto mt-5 h-0.5 w-70 border-0 md:w-xs`}
                ></div>
            </div>
        </div>
    );
}
