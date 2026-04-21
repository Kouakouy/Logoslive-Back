export enum RoomStatus {
  SCHEDULED = 'SCHEDULED',
  LIVE = 'LIVE',
  ENDED = 'ENDED'
}

export class Room {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: string,
    public readonly hostId: string,
    public status: RoomStatus,
    public scheduledAt: Date,
    public readonly participants: string[] = []
  ) {}

  public start() {
    this.status = RoomStatus.LIVE;
  }

  public end() {
    this.status = RoomStatus.ENDED;
  }

  public addParticipant(userId: string) {
    if (!this.participants.includes(userId)) {
      this.participants.push(userId);
    }
  }

  public removeParticipant(userId: string) {
    const index = this.participants.indexOf(userId);
    if (index !== -1) {
      this.participants.splice(index, 1);
    }
  }
}
