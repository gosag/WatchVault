import Movie from '../models/moviesModel.js';
export const addMovie= async (req, res) => {
    try{
    const { adult, backdrop_path, original_language, original_title, overview, popularity, poster_path, release_date, title, video, vote_average, vote_count } = req.body;
    const movieId = req.body.id ?? req.body.movieId;
    if (!Number.isInteger(movieId) || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ message: 'A valid movie id and title are required' });
    }
    const existingMovie = await Movie.findOne({ movieId, userId: req.user.userId });
    if (existingMovie) {
        return res.status(200).json({ message: 'Movie already exists' });
    }
    const movie = new Movie({
        userId: req.user.userId,
        adult,
        backdrop_path,
        movieId,
        original_language,
        original_title,
        overview,
        popularity,
        poster_path,
        release_date,
        title,
        video,
        vote_average,
        vote_count
    });
    await movie.save();
    res.status(201).json({ message: 'Movie added successfully' });
}    catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
}}
export const deleteMovie = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedMovie = await Movie.findOneAndDelete({ movieId: id, userId: req.user.userId });
        if (!deletedMovie) {
            return res.status(404).json({ message: 'Movie not found' });
        }
        res.status(200).json({ message: 'Movie deleted successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

export const getMovies = async (req, res) => {
    try {
        const movies = await Movie.find({ userId: req.user.userId });
        res.status(200).json(movies);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}