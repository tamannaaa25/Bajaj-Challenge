import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bfhlRouter from './routes/bfhl.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'online',
    message: 'Bajaj BFHL challenge backend API is running.'
  });
});

app.use('/', bfhlRouter);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

