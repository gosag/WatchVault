import {Schema, model} from 'mongoose';

const movieSchema = new Schema({
    userId:{type:String, required:true},
    adult: { type: Boolean, required: true },
    backdrop_path: { type: String, required: true },
    movieId: { type: Number, required: true, unique: true },
    original_language: { type: String, required: true },
    original_title: { type: String, required: true },
    overview: { type: String, required: true },
    popularity: { type: Number, required: true },
    poster_path: { type: String, required: true },
    release_date: { type: String, required: true },
    title: { type: String, required: true },
    video: { type: Boolean, required: true },
    vote_average: { type: Number, required: true },
    vote_count: { type: Number, required: true }
});

const Movie = model('Movie', movieSchema);
export default Movie;