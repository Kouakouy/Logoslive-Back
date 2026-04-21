import { IRoomRepository } from '../../domain/repositories/IRoomRepository';
import { Room, RoomStatus } from '../../domain/entities/Room';
import { RoomModel } from './models/RoomModel';

export class MongoRoomRepository implements IRoomRepository {
  async findById(id: string): Promise<Room | null> {
    const doc = await RoomModel.findById(id).exec();
    if (!doc) return null;
    return new Room(doc._id, doc.title, doc.description, doc.hostId, doc.status, doc.scheduledAt, doc.participants);
  }

  async findAllScheduled(): Promise<Room[]> {
    const docs = await RoomModel.find({ status: RoomStatus.SCHEDULED }).exec();
    return docs.map(doc => new Room(doc._id, doc.title, doc.description, doc.hostId, doc.status, doc.scheduledAt, doc.participants));
  }

  async findAllLive(): Promise<Room[]> {
    const docs = await RoomModel.find({ status: RoomStatus.LIVE }).exec();
    return docs.map(doc => new Room(doc._id, doc.title, doc.description, doc.hostId, doc.status, doc.scheduledAt, doc.participants));
  }

  async save(room: Room): Promise<void> {
    await RoomModel.findByIdAndUpdate(
      room.id,
      {
        _id: room.id,
        title: room.title,
        description: room.description,
        hostId: room.hostId,
        status: room.status,
        scheduledAt: room.scheduledAt,
        participants: room.participants
      },
      { upsert: true, new: true }
    ).exec();
  }
}
