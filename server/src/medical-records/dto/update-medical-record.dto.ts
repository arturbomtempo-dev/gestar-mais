import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class UpdateMedicalRecordDto {
    @ApiPropertyOptional({
        description: 'Queixa principal da paciente',
        example: 'Dor abdominal e náuseas frequentes',
    })
    @IsString({ message: 'Chief complaint must be a string' })
    @IsOptional()
    chiefComplaint?: string;

    @ApiPropertyOptional({
        description: 'História da doença atual',
        example: 'Paciente relata dores abdominais há 2 semanas...',
    })
    @IsString({ message: 'History of present illness must be a string' })
    @IsOptional()
    historyOfPresentIllness?: string;

    @ApiPropertyOptional({
        description: 'História pregressa',
        example: 'Hipertensão controlada com medicação...',
    })
    @IsString({ message: 'Past medical history must be a string' })
    @IsOptional()
    pastMedicalHistory?: string;

    @ApiPropertyOptional({
        description: 'História familiar',
        example: 'Mãe com diabetes, pai hipertenso...',
    })
    @IsString({ message: 'Family history must be a string' })
    @IsOptional()
    familyHistory?: string;

    @ApiPropertyOptional({
        description: 'Necessidades psicobiológicas',
        example: 'Sono adequado, alimentação balanceada...',
    })
    @IsString({ message: 'Psychobiological needs must be a string' })
    @IsOptional()
    psychobiologicalNeeds?: string;

    @ApiPropertyOptional({
        description: 'Necessidades sociais',
        example: 'Rede de apoio familiar presente...',
    })
    @IsString({ message: 'Social needs must be a string' })
    @IsOptional()
    socialNeeds?: string;

    @ApiPropertyOptional({
        description: 'Necessidades espirituais',
        example: 'Pratica meditação regularmente...',
    })
    @IsString({ message: 'Spiritual needs must be a string' })
    @IsOptional()
    spiritualNeeds?: string;

    @ApiPropertyOptional({
        description: 'Pressão arterial (mmHg)',
        example: '120/80',
    })
    @IsString({ message: 'Blood pressure must be a string' })
    @IsOptional()
    bloodPressure?: string;

    @ApiPropertyOptional({
        description: 'Frequência cardíaca (bpm)',
        example: '75',
    })
    @IsString({ message: 'Heart rate must be a string' })
    @IsOptional()
    heartRate?: string;

    @ApiPropertyOptional({
        description: 'Temperatura corporal (°C)',
        example: '36.5',
    })
    @IsString({ message: 'Temperature must be a string' })
    @IsOptional()
    temperature?: string;

    @ApiPropertyOptional({
        description: 'Frequência respiratória (rpm)',
        example: '18',
    })
    @IsString({ message: 'Respiratory rate must be a string' })
    @IsOptional()
    respiratoryRate?: string;

    @ApiPropertyOptional({
        description: 'Nível de ferro (mg/dL)',
        example: '12.5',
    })
    @IsString({ message: 'Iron level must be a string' })
    @IsOptional()
    iron?: string;

    @ApiPropertyOptional({
        description: 'Descrição detalhada do exame físico',
        example: 'Abdome levemente distendido, sem massas palpáveis...',
    })
    @IsString({ message: 'Physical exam description must be a string' })
    @IsOptional()
    physicalExamDescription?: string;

    @ApiPropertyOptional({
        description: 'Dados do hemograma completo',
        example: 'Hemoglobina: 13.5 g/dL, Leucócitos: 7.500/mm³...',
    })
    @IsString({ message: 'Complete blood count must be a string' })
    @IsOptional()
    completeBloodCount?: string;

    @ApiPropertyOptional({
        description: 'Medidas antropométricas',
        example: 'Peso: 65kg, Altura: 1.65m, IMC: 23.9...',
    })
    @IsString({ message: 'Anthropometric measurements must be a string' })
    @IsOptional()
    anthropometricMeasurements?: string;

    @ApiPropertyOptional({
        description: 'Resultados de testes rápidos',
        example: 'Glicemia capilar: 95 mg/dL, Teste de gravidez: Positivo...',
    })
    @IsString({ message: 'Rapid tests must be a string' })
    @IsOptional()
    rapidTests?: string;

    @ApiPropertyOptional({
        description: 'Diagnósticos de enfermagem',
        example: 'Risco de nutrição desequilibrada, ansiedade...',
    })
    @IsString({ message: 'Diagnoses must be a string' })
    @IsOptional()
    diagnoses?: string;

    @ApiPropertyOptional({
        description: 'Resultados esperados',
        example: 'Melhora do estado nutricional, redução da ansiedade...',
    })
    @IsString({ message: 'Expected results must be a string' })
    @IsOptional()
    expectedResults?: string;

    @ApiPropertyOptional({
        description: 'Intervenções de enfermagem',
        example: 'Orientação nutricional, técnicas de relaxamento...',
    })
    @IsString({ message: 'Nursing interventions must be a string' })
    @IsOptional()
    nursingInterventions?: string;

    @ApiPropertyOptional({
        description: 'Evolução do quadro',
        example: 'Paciente apresentou melhora dos sintomas após intervenções...',
    })
    @IsString({ message: 'Evolution must be a string' })
    @IsOptional()
    evolution?: string;
}
