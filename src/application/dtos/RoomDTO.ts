import { RoomStatus } from '../../domain/entities/Room';

export interface RoomDTO {
  id: string;
  title: string;
  description: string;
  hostId: string;
  status: RoomStatus;
  scheduledAt: Date;
  participantCount: number;
}
