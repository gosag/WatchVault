import {Schema, model} from 'mongoose';
const movieSchema = new Schema({
  adult: { type: Boolean },
  backdrop_path: { type: String },
  genre_ids: { type: [Number], default: [] },
  movieId: { type: Number, required: true, unique: true },
  title: { type: String, required: true },
  original_language: { type: String },
  original_title: { type: String },
  overview: { type: String, required: true },
  popularity: { type: Number },
  release_date: { type: String, required: true },
  poster_path: { type: String, required: true },
  softcore: { type: Boolean },
  video: { type: Boolean },
  vote_average: { type: Number, required: true },
  vote_count: { type: Number }
});

export default model('Movie', movieSchema);