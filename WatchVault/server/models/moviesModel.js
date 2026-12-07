import {Schema, model} from 'mongoose';

const movieSchema = new Schema({
    userId:{type:String, required:true},
    adult: { type: Boolean },
    backdrop_path: { type: String },
    movieId: { type: Number, required: true},
    original_language: { type: String },
    original_title: { type: String },
    overview: { type: String },
    popularity: { type: Number },
    poster_path: { type: String },
    release_date: { type: String },
    title: { type: String, required: true },
    video: { type: Boolean },
    vote_average: { type: Number },
    vote_count: { type: Number }
});

const Movie = model('Movie', movieSchema);
export default Movie;