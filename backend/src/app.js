import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';


import eventRoutes from './routes/event.routes.js';
import landingPageRoutes from './routes/landingPage.routes.js';
import formRoutes from './routes/form.routes.js';
import ticketRoutes from './routes/ticket.routes.js';
import registrationRoutes from './routes/registration.routes.js';
import publicRoutes from './routes/public.routes.js';


const app = express();

if (env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: new URL(env.CLIENT_URL).origin, // exact-match allowlist (single frontend)
    credentials: true, // lets the browser send the auth cookie
  })
);
app.use(express.json({ limit: '1mb' })); // only parses application/json
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));
app.use('/api/auth', authRoutes);


app.use('/api/events', eventRoutes);
app.use('/api/landing-pages', landingPageRoutes);
app.use('/api/forms', formRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/public', publicRoutes);


app.use(notFound);
app.use(errorHandler);

export default app;
