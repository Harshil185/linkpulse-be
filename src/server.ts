import { config } from 'dotenv';
import { app } from './app';
import { connectDB } from './config/db';

config();
const PORT = Number(process.env.PORT);

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`LinkPulse API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();