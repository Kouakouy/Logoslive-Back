import mongoose, { Schema, Document } from 'mongoose';
import { Role } from '../../../domain/value-objects/Role';

export interface UserDocument extends Document<string> {
  email: string;
  name: string;
  role: Role;
  passwordHash: string;
}

const UserSchema: Schema = new Schema({
  _id: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  role: { type: String, enum: Object.values(Role), default: Role.FAITHFUL },
  passwordHash: { type: String, required: false }
});

export const UserModel = mongoose.model<UserDocument>('User', UserSchema);
