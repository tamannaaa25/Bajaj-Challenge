import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bfhlRouter from './routes/bfhl.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Enable CORS for all origins (useful for testing frontend client calls)
app.use(cors());

// Configure JSON body parser with 10mb limit for base64 file payloads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Root health check endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'online',
    message: 'Bajaj BFHL challenge backend API is running.'
  });
});

// Register routes
app.use('/', bfhlRouter);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
