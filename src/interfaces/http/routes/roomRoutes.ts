import { Router } from 'express';
import { RoomController } from '../controllers/RoomController';

const router = Router();
const roomController = new RoomController();

router.post('/', (req, res) => roomController.createRoom(req, res));
router.get('/live', (req, res) => roomController.getLiveRooms(req, res));
router.get('/scheduled', (req, res) => roomController.getScheduledRooms(req, res));
router.post('/:roomId/start', (req, res) => roomController.startSession(req, res));
router.post('/:roomId/end', (req, res) => roomController.endSession(req, res));
router.post('/:roomId/join', (req, res) => roomController.joinRoom(req, res));

export default router;
