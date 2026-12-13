import 'dotenv/config'
import express from 'express';
import routes from './routes/ai.js';
import morgan from 'morgan';
import cors from 'cors';
import connectDB from './config/db.js';
import AuthRouter from './routes/auth.js';
import moviesRouter from './routes/moviesRoutes.js';
import tmdbRouter from './routes/tmdb.js';
connectDB();
const corsOptions = {
  origin: ["https://watchvault.gosagirma.me",'http://localhost:5173'],
  methods: ['POST','GET', 'DELETE', 'PUT', 'PATCH'],
  allowedHeaders: 'Content-Type,Authorization',
  credentials: true,
};
const app = express();
app.use(morgan('dev'));
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get('/', (req, res) => {
  res.send('Server is running');
});
app.use('/api/ai', routes);
app.use('/api/movies', moviesRouter);
app.use('/api/tmdb', tmdbRouter);
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});
app.use('/api/auth', AuthRouter);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
