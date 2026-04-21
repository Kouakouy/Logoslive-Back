import { IRoomRepository } from '../../domain/repositories/IRoomRepository';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { RoomStatus } from '../../domain/entities/Room';
import { Role } from '../../domain/value-objects/Role';

export class EndSession {
  constructor(
    private roomRepository: IRoomRepository,
    private userRepository: IUserRepository
  ) {}

  public async execute(userId: string, roomId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    const room = await this.roomRepository.findById(roomId);

    if (!user || user.role !== Role.PRIEST) {
      throw new Error("Only priests can end a session.");
    }
    
    if (!room) {
      throw new Error("Room not found.");
    }
    
    if (room.hostId !== userId) {
      throw new Error("Only the host can end their session.");
    }

    if (room.status === RoomStatus.ENDED) {
      return; // Already ended
    }

    room.status = RoomStatus.ENDED;
    await this.roomRepository.save(room);
  }
}
