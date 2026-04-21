import { Message, MessageType } from '../../domain/entities/Message';
import { RoomStatus } from '../../domain/entities/Room';
import { IRoomRepository } from '../../domain/repositories/IRoomRepository';

export class RaiseHand {
  constructor(private roomRepository: IRoomRepository) {}

  public async execute(userId: string, roomId: string): Promise<Message> {
    const room = await this.roomRepository.findById(roomId);

    if (!room) throw new Error("Room not found.");
    if (room.status !== RoomStatus.LIVE) throw new Error("La session n'est pas encore en direct.");
    // Permettre à tout participant ou à l'hôte de lever la main

    // Represent a hand raise as a special system message
    const message = new Message(
      Math.random().toString(36).substring(7),
      roomId,
      userId,
      "USER_RAISED_HAND",
      MessageType.HAND_RAISE,
      new Date()
    );

    return message;
  }
}
