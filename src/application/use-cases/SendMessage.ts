import { Message, MessageType } from '../../domain/entities/Message';
import { RoomStatus } from '../../domain/entities/Room';
import { IRoomRepository } from '../../domain/repositories/IRoomRepository';

export class SendMessage {
  constructor(private roomRepository: IRoomRepository) {}

  public async execute(userId: string, roomId: string, content: string, type: MessageType = MessageType.CHAT): Promise<Message> {
    const room = await this.roomRepository.findById(roomId);

    if (!room) throw new Error("Room not found.");
    if (room.status === RoomStatus.ENDED) throw new Error("La session est terminée.");
    // Hôte peut toujours envoyer; participants peuvent envoyer si la session est active

    const message = new Message(
      Math.random().toString(36).substring(7),
      roomId,
      userId,
      content,
      type,
      new Date()
    );

    // Normally we would save the message to an IMessageRepository, but for brevity, it's emitted over WebSocket next
    return message;
  }
}
