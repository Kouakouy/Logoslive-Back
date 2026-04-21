import mongoose, { Schema, Document } from 'mongoose';
import { RoomStatus } from '../../../domain/entities/Room';

export interface RoomDocument extends Document<string> {
  title: string;
  description: string;
  hostId: string;
  status: RoomStatus;
  scheduledAt: Date;
  participants: string[];
}

const RoomSchema: Schema = new Schema({
  _id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: false },
  hostId: { type: String, required: true },
  status: { type: String, enum: Object.values(RoomStatus), default: RoomStatus.SCHEDULED },
  scheduledAt: { type: Date, required: true },
  participants: { type: [String], default: [] }
});

export const RoomModel = mongoose.model<RoomDocument>('Room', RoomSchema);
