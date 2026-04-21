export enum MessageType {
  CHAT = 'CHAT',
  PRAYER_INTENTION = 'PRAYER_INTENTION',
  HAND_RAISE = 'HAND_RAISE'
}

export class Message {
  constructor(
    public readonly id: string,
    public readonly roomId: string,
    public readonly authorId: string,
    public readonly content: string,
    public readonly type: MessageType,
    public readonly timestamp: Date
  ) {}
}
