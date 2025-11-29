-- CreateTable
CREATE TABLE "medical_records" (
    "id" TEXT NOT NULL,
    "recordNumber" SERIAL NOT NULL,
    "patientId" TEXT NOT NULL,
    "patientName" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdByName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "chiefComplaint" TEXT NOT NULL,
    "historyOfPresentIllness" TEXT NOT NULL,
    "pastMedicalHistory" TEXT NOT NULL,
    "familyHistory" TEXT NOT NULL,
    "psychobiologicalNeeds" TEXT NOT NULL,
    "socialNeeds" TEXT NOT NULL,
    "spiritualNeeds" TEXT NOT NULL,
    "bloodPressure" DOUBLE PRECISION NOT NULL,
    "heartRate" DOUBLE PRECISION NOT NULL,
    "temperature" DOUBLE PRECISION NOT NULL,
    "respiratoryRate" DOUBLE PRECISION NOT NULL,
    "iron" DOUBLE PRECISION NOT NULL,
    "physicalExamDescription" TEXT NOT NULL,
    "completeBloodCount" TEXT NOT NULL,
    "anthropometricMeasurements" TEXT NOT NULL,
    "rapidTests" TEXT NOT NULL,
    "diagnoses" TEXT NOT NULL,
    "expectedResults" TEXT NOT NULL,
    "nursingInterventions" TEXT NOT NULL,
    "evolution" TEXT NOT NULL,

    CONSTRAINT "medical_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medical_record_edits" (
    "id" TEXT NOT NULL,
    "medicalRecordId" TEXT NOT NULL,
    "nurseId" TEXT NOT NULL,
    "nurseName" TEXT NOT NULL,
    "editedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "medical_record_edits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "medical_records_recordNumber_key" ON "medical_records"("recordNumber");

-- CreateIndex
CREATE UNIQUE INDEX "medical_records_patientId_key" ON "medical_records"("patientId");

-- AddForeignKey
ALTER TABLE "medical_records" ADD CONSTRAINT "medical_records_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medical_record_edits" ADD CONSTRAINT "medical_record_edits_medicalRecordId_fkey" FOREIGN KEY ("medicalRecordId") REFERENCES "medical_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medical_record_edits" ADD CONSTRAINT "medical_record_edits_nurseId_fkey" FOREIGN KEY ("nurseId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
