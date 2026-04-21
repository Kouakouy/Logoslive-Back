import { Role } from '../value-objects/Role';

export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string,
    public readonly role: Role,
    public readonly passwordHash?: string
  ) {}
}
