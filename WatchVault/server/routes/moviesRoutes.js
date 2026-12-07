import express from 'express';
import authMiddleware from '../middlewares/authMiddleware.js';
import { addMovie, deleteMovie } from '../controllers/moviesController.js';
const moviesRouter = express.Router();
moviesRouter.post('/add',authMiddleware, addMovie);
moviesRouter.get('/get', authMiddleware, (req, res) => {
    res.json({ message: 'Movies retrieved successfully' });
});
moviesRouter.delete('/delete/:id', authMiddleware, deleteMovie);
export default moviesRouter;