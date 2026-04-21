import express from 'express';
import http from 'http';
import cors from 'cors';
import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import roomRoutes from './interfaces/http/routes/roomRoutes';
import userRoutes from './interfaces/http/routes/userRoutes';
import { LiveGateway } from './interfaces/websocket/LiveGateway';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Setup Middleware
app.use(cors());
app.use(express.json());

// Main Routes
app.use('/api/rooms', roomRoutes);
app.use('/api/users', userRoutes);

// Setup WebSocket
new LiveGateway(server);

const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/logoslive';

// Start HTTP server (sans attendre MongoDB pour que le process reste vivant)
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

// Connexion MongoDB
mongoose.connect(MONGO_URI).then(() => {
  console.log('✅ Connected to MongoDB');
}).catch(err => {
  console.error('❌ MongoDB connection error:', err.message);
  if (err.message?.includes('IP')) {
    console.error('');
    console.error('💡 SOLUTION : Allez sur https://cloud.mongodb.com/ → votre cluster → Network Access');
    console.error('   → Add IP Address → Add Current IP Address (ou "Allow Access from Anywhere" pour le dev)');
    console.error('');
  }
  // Le serveur HTTP continue à tourner — les requêtes DB échoueront proprement
});
