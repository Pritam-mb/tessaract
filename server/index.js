import 'dotenv/config';
import express from 'express';
import { applyCors, handleEmail, handleHealth } from './emailHandlers.js';

const app = express();
const PORT = Number(process.env.API_PORT || process.env.PORT || 3001);

app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.get('/api/health', handleHealth);
app.post('/api/email', handleEmail);

app.listen(PORT, () => {
  const mailerConfigured = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
  console.log(`[tesseract-api] listening on http://localhost:${PORT} (mailer=${mailerConfigured})`);
});
