import { Request, Response } from 'express';
import { MongoUserRepository } from '../../../infrastructure/database/MongoUserRepository';
import { User } from '../../../domain/entities/User';
import { Role } from '../../../domain/value-objects/Role';

export class UserController {
  private userRepo: MongoUserRepository;

  constructor() {
    this.userRepo = new MongoUserRepository();
  }

  public async login(req: Request, res: Response) {
    const { name, role } = req.body;
    if (!name || !role) {
      return res.status(400).json({ error: 'Les champs "name" et "role" sont obligatoires.' });
    }
    try {
      // Pour la démo : le nom est utilisé comme identifiant unique (email)
      const identifier = name.toLowerCase().trim();
      let user = await this.userRepo.findByEmail(identifier);
      
      if (!user) {
        const id = 'user_' + Math.random().toString(36).substring(2, 9);
        user = new User(id, identifier, name, role as Role);
        await this.userRepo.save(user);
      } else if (user.role !== role) {
        // Mettre à jour le rôle si changé
        user = new User(user.id, user.email, user.name, role as Role);
        await this.userRepo.save(user);
      }

      // Retourner explicitement toutes les propriétés (class instance → JSON)
      res.status(200).json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
