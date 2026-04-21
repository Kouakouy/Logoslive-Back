import { Room } from '../entities/Room';

export interface IRoomRepository {
  findById(id: string): Promise<Room | null>;
  findAllScheduled(): Promise<Room[]>;
  findAllLive(): Promise<Room[]>;
  save(room: Room): Promise<void>;
}
