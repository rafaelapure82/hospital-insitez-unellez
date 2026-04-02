export class PatientRegisteredEvent {
  constructor(
    public readonly patientId: string,
    public readonly patientType: string,
    public readonly registeredAt: Date = new Date(),
  ) {}
}

export class PatientUpdatedEvent {
  constructor(
    public readonly patientId: string,
    public readonly updatedFields: string[],
    public readonly updatedAt: Date = new Date(),
  ) {}
}
