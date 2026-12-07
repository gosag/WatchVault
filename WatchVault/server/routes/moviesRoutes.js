import express from 'express';
import authMiddleware from '../middlewares/authMiddleware.js';
import { addMovie, deleteMovie, getMovies } from '../controllers/moviesController.js';
const moviesRouter = express.Router();
moviesRouter.post('/add',authMiddleware, addMovie);
moviesRouter.get('/get', authMiddleware, getMovies);
moviesRouter.delete('/delete/:id', authMiddleware, deleteMovie);
export default moviesRouter;