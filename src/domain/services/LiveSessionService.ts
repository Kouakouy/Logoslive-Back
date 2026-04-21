import { Room, RoomStatus } from '../entities/Room';
import { User } from '../entities/User';
import { Role } from '../value-objects/Role';

export class LiveSessionService {
  public static canStartSession(user: User, room: Room): boolean {
    return user.id === room.hostId && user.role === Role.PRIEST && room.status === RoomStatus.SCHEDULED;
  }

  public static canJoinSession(room: Room): boolean {
    return room.status === RoomStatus.LIVE;
  }
}
