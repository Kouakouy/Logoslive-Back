import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import { SendMessage } from '../../application/use-cases/SendMessage';
import { RaiseHand } from '../../application/use-cases/RaiseHand';
import { StartSession } from '../../application/use-cases/StartSession';
import { MongoRoomRepository } from '../../infrastructure/database/MongoRoomRepository';
import { MongoUserRepository } from '../../infrastructure/database/MongoUserRepository';

export class LiveGateway {
  private io: Server;
  private roomRepo: MongoRoomRepository;
  private sendMessageUseCase: SendMessage;
  private raiseHandUseCase: RaiseHand;
  private startSessionUseCase: StartSession;

  constructor(server: HttpServer) {
    this.io = new Server(server, { cors: { origin: '*' } });
    this.roomRepo = new MongoRoomRepository();
    const userRepo = new MongoUserRepository();
    this.sendMessageUseCase = new SendMessage(this.roomRepo);
    this.raiseHandUseCase = new RaiseHand(this.roomRepo);
    this.startSessionUseCase = new StartSession(this.roomRepo, userRepo);

    this.setupListeners();
  }

  private setupListeners() {
    this.io.on('connection', (socket: Socket) => {
      console.log('Client connected:', socket.id);

      // ─── Room join (chat) ────────────────────────────────────────────
      socket.on('joinRoom', (roomId: string) => {
        socket.join(roomId);
        console.log(`Socket ${socket.id} joined room ${roomId}`);
      });

      // ─── Chat / messages ─────────────────────────────────────────────
      socket.on('sendMessage', async (data: { userId: string; roomId: string; content: string; type?: string }) => {
        try {
          const message = await this.sendMessageUseCase.execute(data.userId, data.roomId, data.content, data.type as any);
          this.io.to(data.roomId).emit('newMessage', message);
        } catch (error: any) {
          socket.emit('error', { message: error.message });
        }
      });

      // ─── Lever la main ───────────────────────────────────────────────
      socket.on('raiseHand', async (data: { userId: string; roomId: string }) => {
        try {
          const message = await this.raiseHandUseCase.execute(data.userId, data.roomId);
          this.io.to(data.roomId).emit('handRaised', message);
        } catch (error: any) {
          socket.emit('error', { message: error.message });
        }
      });

      // ─── WebRTC Signaling ────────────────────────────────────────────
      // Un peer rejoint la salle vidéo et notifie les autres
      socket.on('peer-join', (data: { roomId: string; userName: string }) => {
        // Notifier tous les autres dans la salle qu'un nouveau peer est arrivé
        socket.to(data.roomId).emit('peer-joined', {
          peerId: socket.id,
          userName: data.userName,
        });
        console.log(`[WebRTC] peer-join: ${socket.id} (${data.userName}) in room ${data.roomId}`);
      });

      // Relai d'une offre SDP vers un peer spécifique
      socket.on('webrtc-offer', (data: { to: string; sdp: RTCSessionDescriptionInit }) => {
        this.io.to(data.to).emit('webrtc-offer', {
          from: socket.id,
          sdp: data.sdp,
        });
      });

      // Relai d'une réponse SDP
      socket.on('webrtc-answer', (data: { to: string; sdp: RTCSessionDescriptionInit }) => {
        this.io.to(data.to).emit('webrtc-answer', {
          from: socket.id,
          sdp: data.sdp,
        });
      });

      // Relai des candidats ICE
      socket.on('webrtc-ice-candidate', (data: { to: string; candidate: RTCIceCandidateInit }) => {
        this.io.to(data.to).emit('webrtc-ice-candidate', {
          from: socket.id,
          candidate: data.candidate,
        });
      });

      // Un peer quitte la salle vidéo
      socket.on('peer-leave', (roomId: string) => {
        socket.to(roomId).emit('peer-left', { peerId: socket.id });
        console.log(`[WebRTC] peer-leave: ${socket.id} from room ${roomId}`);
      });

      // ─── Session control via WebSocket (pour notifier tous les clients) ─
      socket.on('session-started', (roomId: string) => {
        // Notifier tous les fidèles en attente que la session démarre
        this.io.to(roomId).emit('session-started');
        console.log(`[Session] Session started in room ${roomId}`);
      });

      socket.on('session-ended', (roomId: string) => {
        this.io.to(roomId).emit('session-ended');
        console.log(`[Session] Session ended in room ${roomId}`);
      });

      // ─── Disconnect ──────────────────────────────────────────────────
      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });
  }
}
