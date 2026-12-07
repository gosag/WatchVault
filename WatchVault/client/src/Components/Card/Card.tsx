import "./Card.css";
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../../service/axios.js";
import type { WatchlistMovie } from "../../utils/pendingMovie.js";
type CardProps={
  watchList: WatchlistMovie[],
  setWatchList: React.Dispatch<React.SetStateAction<WatchlistMovie[]>>,
  tryMovie: WatchlistMovie,
  isToggled:boolean
};
const removeMovies= async (movieId:number)=>{
  try {
    await api.delete(`/movies/delete/${movieId}`);
  } catch (error) {
    console.error("Error removing movie:", error);
  }
}
const savePendingMovie = async (movie: CardProps["tryMovie"]) => {
  localStorage.setItem("pendingMovie", JSON.stringify(movie));
};

const Card = ({ tryMovie, watchList, setWatchList, isToggled }: CardProps) => {
  const [ratingValue, setRatingValue] = useState("rating-0.png");
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const navigate = useNavigate();

  // covers images that were already cached/complete before React attached onLoad
  useEffect(() => {
    if (imgRef.current?.complete) setImgLoaded(true);
  }, []);
  useEffect(() => {
    const vote = tryMovie.vote_average;
    if (vote < 1) setRatingValue("rating-0.png");
    else if (vote < 2) setRatingValue("rating-05.png");
    else if (vote < 3) setRatingValue("rating-10.png");
    else if (vote < 4) setRatingValue("rating-15.png");
    else if (vote < 5) setRatingValue("rating-20.png");
    else if (vote < 6) setRatingValue("rating-25.png");
    else if (vote < 7) setRatingValue("rating-30.png");
    else if (vote < 8) setRatingValue("rating-35.png");
    else if (vote < 9) setRatingValue("rating-40.png");
    else if (vote < 10) setRatingValue("rating-45.png");
    else setRatingValue("rating-50.png");
  }, [tryMovie.vote_average]);
  const isFavorite = watchList.some(
    (movie: any) => movie.id === tryMovie.id
  );
  const LoggedIn= localStorage.getItem("loggedin") !== null;
  async function toggleWatchList() {
    if(!LoggedIn){
      savePendingMovie(tryMovie);
      navigate("/login", { state: { isToggled: isToggled } });
    }
    else{
    if (isFavorite) {
      setWatchList(prev =>
        prev.filter(movie => movie.id !== tryMovie.id)
      );
      removeMovies(tryMovie.id);
    } else {
      try {
        await api.post("/movies/add", tryMovie);
        setWatchList(prev =>
          prev.some(movie => movie.id === tryMovie.id) ? prev : [...prev, tryMovie]
        );
      } catch (error) {
        console.error("Error adding movie:", error);
        alert("Could not save this movie. Please try again.");
      }
    }
  }}
const imageUrl = tryMovie.poster_path
    ? `https://image.tmdb.org/t/p/w500${tryMovie.poster_path}`
    : "https://via.placeholder.com/500x750?text=No+Image";
  return (
    <div className={`card ${isToggled ? "dim-light-card" : ""} ${imgLoaded ? "is-loaded" : ""}`}>
      <div className="inner-card-container">

        {/* Favorite Button Overlay */}
        <div
          className={`fav-container ${isFavorite ? "is-favourite" : ""}`}
          onClick={toggleWatchList}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleWatchList();
            }
          }}
          role="button"
          tabIndex={0}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? "Remove from Watchlist" : "Add to Watchlist"}
          title={isFavorite ? "Remove from Watchlist" : "Add to Watchlist"}
        >
          <i className="fa-solid fa-heart"></i>
        </div>

        {/* Poster Background */}
        <img
          ref={imgRef}
          className="movie-poster"
          loading="lazy"
          src={imageUrl}
          alt={tryMovie.title}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgLoaded(true)}
        />

        {/* Content Overlay */}
        <div className="card-overlay">
          <div className="content-wrapper">
            <h3 className="movie-title" title={tryMovie.title}>
              {tryMovie.title}
            </h3>

            <div className="movie-info">
              <div className="vote-average">
                <img
                  className="star-image"
                  src={`/ratings/${ratingValue}`}
                  alt="rating"
                />
                <span className="rating-text">{(tryMovie.vote_average).toFixed(1)}</span>
              </div>
              
              
            </div>
            <div className="release-year-container">
            {tryMovie.release_date && (
                <div className="release-year">{tryMovie.release_date.split('-')[0]}</div>
              )}
            </div>

            <div className="action-wrapper">
              <Link to="Details" state={{ tryMovie, isToggled }} className="details-link">
                <button className="full-details">
                  <i className="fa-solid fa-play"></i> View Details
                </button>
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
export default Card;