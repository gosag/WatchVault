import express from 'express';
import { addMovie, deleteMovie } from '../controllers/moviesController.js';
const moviesRouter = express.Router();
moviesRouter.post('/add', addMovie);
moviesRouter.delete('/delete/:id', deleteMovie);
export default moviesRouter;