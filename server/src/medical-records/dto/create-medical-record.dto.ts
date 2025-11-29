import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsPositive, IsString, IsUUID } from 'class-validator';

export class CreateMedicalRecordDto {
    @ApiProperty({
        description: 'ID da paciente para quem o prontuário será criado',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @IsUUID('4', { message: 'Patient ID must be a valid UUID' })
    @IsNotEmpty({ message: 'Patient ID is required' })
    patientId: string;

    @ApiProperty({
        description: 'Queixa principal da paciente',
        example: 'Dor abdominal e náuseas frequentes',
    })
    @IsString({ message: 'Chief complaint must be a string' })
    @IsNotEmpty({ message: 'Chief complaint is required' })
    chiefComplaint: string;

    @ApiProperty({
        description: 'História da doença atual',
        example: 'Paciente relata dores abdominais há 2 semanas...',
    })
    @IsString({ message: 'History of present illness must be a string' })
    @IsNotEmpty({ message: 'History of present illness is required' })
    historyOfPresentIllness: string;

    @ApiProperty({
        description: 'História pregressa',
        example: 'Hipertensão controlada com medicação...',
    })
    @IsString({ message: 'Past medical history must be a string' })
    @IsNotEmpty({ message: 'Past medical history is required' })
    pastMedicalHistory: string;

    @ApiProperty({
        description: 'História familiar',
        example: 'Mãe com diabetes, pai hipertenso...',
    })
    @IsString({ message: 'Family history must be a string' })
    @IsNotEmpty({ message: 'Family history is required' })
    familyHistory: string;

    @ApiProperty({
        description: 'Necessidades psicobiológicas',
        example: 'Sono adequado, alimentação balanceada...',
    })
    @IsString({ message: 'Psychobiological needs must be a string' })
    @IsNotEmpty({ message: 'Psychobiological needs are required' })
    psychobiologicalNeeds: string;

    @ApiProperty({
        description: 'Necessidades sociais',
        example: 'Rede de apoio familiar presente...',
    })
    @IsString({ message: 'Social needs must be a string' })
    @IsNotEmpty({ message: 'Social needs are required' })
    socialNeeds: string;

    @ApiProperty({
        description: 'Necessidades espirituais',
        example: 'Pratica meditação regularmente...',
    })
    @IsString({ message: 'Spiritual needs must be a string' })
    @IsNotEmpty({ message: 'Spiritual needs are required' })
    spiritualNeeds: string;

    @ApiProperty({
        description: 'Pressão arterial (mmHg)',
        example: '120/80',
    })
    @IsString({ message: 'Blood pressure must be a string' })
    @IsNotEmpty({ message: 'Blood pressure is required' })
    bloodPressure: string;

    @ApiProperty({
        description: 'Frequência cardíaca (bpm)',
        example: '75',
    })
    @IsString({ message: 'Heart rate must be a string' })
    @IsNotEmpty({ message: 'Heart rate is required' })
    heartRate: string;

    @ApiProperty({
        description: 'Temperatura corporal (°C)',
        example: '36.5',
    })
    @IsString({ message: 'Temperature must be a string' })
    @IsNotEmpty({ message: 'Temperature is required' })
    temperature: string;

    @ApiProperty({
        description: 'Frequência respiratória (rpm)',
        example: '18',
    })
    @IsString({ message: 'Respiratory rate must be a string' })
    @IsNotEmpty({ message: 'Respiratory rate is required' })
    respiratoryRate: string;

    @ApiProperty({
        description: 'Nível de ferro (mg/dL)',
        example: '12.5',
    })
    @IsString({ message: 'Iron level must be a string' })
    @IsNotEmpty({ message: 'Iron level is required' })
    iron: string;

    @ApiProperty({
        description: 'Descrição detalhada do exame físico',
        example: 'Abdome levemente distendido, sem massas palpáveis...',
    })
    @IsString({ message: 'Physical exam description must be a string' })
    @IsNotEmpty({ message: 'Physical exam description is required' })
    physicalExamDescription: string;

    @ApiProperty({
        description: 'Dados do hemograma completo',
        example: 'Hemoglobina: 13.5 g/dL, Leucócitos: 7.500/mm³...',
    })
    @IsString({ message: 'Complete blood count must be a string' })
    @IsNotEmpty({ message: 'Complete blood count is required' })
    completeBloodCount: string;

    @ApiProperty({
        description: 'Medidas antropométricas',
        example: 'Peso: 65kg, Altura: 1.65m, IMC: 23.9...',
    })
    @IsString({ message: 'Anthropometric measurements must be a string' })
    @IsNotEmpty({ message: 'Anthropometric measurements are required' })
    anthropometricMeasurements: string;

    @ApiProperty({
        description: 'Resultados de testes rápidos',
        example: 'Glicemia capilar: 95 mg/dL, Teste de gravidez: Positivo...',
    })
    @IsString({ message: 'Rapid tests must be a string' })
    @IsNotEmpty({ message: 'Rapid tests are required' })
    rapidTests: string;

    @ApiProperty({
        description: 'Diagnósticos de enfermagem',
        example: 'Risco de nutrição desequilibrada, ansiedade...',
    })
    @IsString({ message: 'Diagnoses must be a string' })
    @IsNotEmpty({ message: 'Diagnoses are required' })
    diagnoses: string;

    @ApiProperty({
        description: 'Resultados esperados',
        example: 'Melhora do estado nutricional, redução da ansiedade...',
    })
    @IsString({ message: 'Expected results must be a string' })
    @IsNotEmpty({ message: 'Expected results are required' })
    expectedResults: string;

    @ApiProperty({
        description: 'Intervenções de enfermagem',
        example: 'Orientação nutricional, técnicas de relaxamento...',
    })
    @IsString({ message: 'Nursing interventions must be a string' })
    @IsNotEmpty({ message: 'Nursing interventions are required' })
    nursingInterventions: string;

    @ApiProperty({
        description: 'Evolução do quadro',
        example: 'Paciente apresentou melhora dos sintomas após intervenções...',
    })
    @IsString({ message: 'Evolution must be a string' })
    @IsNotEmpty({ message: 'Evolution is required' })
    evolution: string;
}
