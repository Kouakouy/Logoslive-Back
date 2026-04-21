import { Request, Response } from 'express';
import { CreateRoom } from '../../../application/use-cases/CreateRoom';
import { JoinRoom } from '../../../application/use-cases/JoinRoom';
import { StartSession } from '../../../application/use-cases/StartSession';
import { EndSession } from '../../../application/use-cases/EndSession';
import { MongoRoomRepository } from '../../../infrastructure/database/MongoRoomRepository';
import { MongoUserRepository } from '../../../infrastructure/database/MongoUserRepository';
import { JitsiService } from '../../../infrastructure/realtime/JitsiService';

export class RoomController {
  private createRoomUseCase: CreateRoom;
  private joinRoomUseCase: JoinRoom;
  private startSessionUseCase: StartSession;
  private endSessionUseCase: EndSession;
  private roomRepo: MongoRoomRepository;

  constructor() {
    this.roomRepo = new MongoRoomRepository();
    const userRepo = new MongoUserRepository();
    
    this.createRoomUseCase = new CreateRoom(this.roomRepo, userRepo);
    this.joinRoomUseCase = new JoinRoom(this.roomRepo, userRepo);
    this.startSessionUseCase = new StartSession(this.roomRepo, userRepo);
    this.endSessionUseCase = new EndSession(this.roomRepo, userRepo);
  }

  public async createRoom(req: Request, res: Response) {
    try {
      const { hostId, title, description, scheduledAt } = req.body;
      const room = await this.createRoomUseCase.execute(hostId, title, description, new Date(scheduledAt));
      res.status(201).json(room);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  public async startSession(req: Request, res: Response) {
    try {
      const roomId = req.params.roomId as string;
      const { userId } = req.body;
      await this.startSessionUseCase.execute(userId, roomId);
      res.status(200).json({ message: "Session started successfully." });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  public async endSession(req: Request, res: Response) {
    try {
      const roomId = req.params.roomId as string;
      const { userId } = req.body;
      await this.endSessionUseCase.execute(userId, roomId);
      res.status(200).json({ message: "Session ended successfully." });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  public async joinRoom(req: Request, res: Response) {
    try {
      const roomId = req.params.roomId as string;
      const { userId } = req.body;
      await this.joinRoomUseCase.execute(userId, roomId);
      
      const jitsiUrl = JitsiService.generateRoomUrl(roomId);
      res.status(200).json({ jitsiUrl, message: "Joined successfully." });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  public async getLiveRooms(req: Request, res: Response) {
    try {
      const rooms = await this.roomRepo.findAllLive();
      res.status(200).json(rooms);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  public async getScheduledRooms(req: Request, res: Response) {
    try {
      const rooms = await this.roomRepo.findAllScheduled();
      res.status(200).json(rooms);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
