import Movie from '../models/moviesModel.js';
export const addMovie= async (req, res) => {
    try{
    const { adult, backdrop_path, id, original_language, original_title, overview, popularity, poster_path, release_date, title, video, vote_average, vote_count } = req.body;
    console.log(req.body);
    const existingMovie = await Movie.findOne({ movieId: id, userId: req.user.userId });
    if (existingMovie) {
        return res.status(400).json({ message: 'Movie already exists' });
    }
    const movie = new Movie({
        userId: req.user.userId,
        adult,
        backdrop_path,
        movieId: id,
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
