import { Room, RoomStatus } from '../../domain/entities/Room';
import { IRoomRepository } from '../../domain/repositories/IRoomRepository';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { Role } from '../../domain/value-objects/Role';

export class CreateRoom {
  constructor(
    private roomRepository: IRoomRepository,
    private userRepository: IUserRepository
  ) {}

  public async execute(hostId: string, title: string, description: string, scheduledAt: Date): Promise<Room> {
    const user = await this.userRepository.findById(hostId);
    
    if (!user || user.role !== Role.PRIEST) {
      throw new Error("Only priests can create rooms.");
    }

    const roomId = Math.random().toString(36).substring(7); // Simple ID generation for now
    
    const room = new Room(
      roomId,
      title,
      description,
      hostId,
      RoomStatus.SCHEDULED,
      scheduledAt
    );

    await this.roomRepository.save(room);
    return room;
  }
}
