export class Rating {
    public id: string;

    public score: number;

    public comment?: string;

    public appointmentId: string;

    public nurseId: string;

    public patientId: string;

    public createdAt?: Date;

    public updatedAt?: Date;
    public hasComment(): boolean {
        return !!this.comment && this.comment.trim().length > 0;
    }

    public getFormattedScore(): string {
        return this.score.toFixed(1);
    }
}
