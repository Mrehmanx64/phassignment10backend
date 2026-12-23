import mongoose from 'mongoose';
import { app } from './app.js';
import { env } from './config/env.js';
const server = app.listen(env.PORT, () => console.log(`API on ${env.PORT}`));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => server.close(async () => { await mongoose.disconnect(); process.exit(0); }));
