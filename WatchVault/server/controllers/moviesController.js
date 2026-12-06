import Movie from "../models/movieModel.js";
export const addMovie = async (req, res) => {
  try {
    const {adult, backdrop_path, id, title, original_language, original_title, overview, popularity, release_date, poster_path, softcore, video, vote_average, vote_count} = req.body;
    console.log("Received movie data:", req.body);
    const existingMovie = await Movie.findOne({ movieId: id });
    if (existingMovie) {
      return res.status(400).json({ message: "Movie already exists" });
    }
    const newMovie = new Movie({
      adult,
      backdrop_path,
      movieId: id,
      title,
      original_language,
      original_title,
      overview,
      popularity,
      release_date,
      poster_path,
      softcore,
      video,
      vote_average,
      vote_count
    });
    await newMovie.save();
    res.status(201).json(newMovie);
  } catch (error) {
    console.error("Error adding movie:", error);
    res.status(500).json({ message: error.message });
  }
};
export const deleteMovie = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedMovie = await Movie.findOneAndDelete({ movieId: id });
    if (!deletedMovie) {
      return res.status(404).json({ message: "Movie not found" });
    }
    console.log(`Deleted movie with ID: ${id}`);
    res.status(200).json({ message: "Movie deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}