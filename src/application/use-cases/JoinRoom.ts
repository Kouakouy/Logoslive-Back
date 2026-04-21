import { IRoomRepository } from '../../domain/repositories/IRoomRepository';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { LiveSessionService } from '../../domain/services/LiveSessionService';

export class JoinRoom {
  constructor(
    private roomRepository: IRoomRepository,
    private userRepository: IUserRepository
  ) {}

  public async execute(userId: string, roomId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    const room = await this.roomRepository.findById(roomId);

    if (!user) throw new Error("User not found.");
    if (!room) throw new Error("Room not found.");

    if (!LiveSessionService.canJoinSession(room)) {
      throw new Error("Room is not live yet or has ended.");
    }

    room.addParticipant(user.id);
    await this.roomRepository.save(room);
  }
}
