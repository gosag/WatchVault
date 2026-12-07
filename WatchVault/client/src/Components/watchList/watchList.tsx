import { useEffect, useState } from "react";
import "./watchList.css";
import { Link, useOutletContext } from "react-router-dom";
import type { WatchlistContext } from "../Layouts/RootLayout.js";
import api from "../../../service/axios.js";
function WatchList() {
    const { watchList, setWatchList } = useOutletContext<WatchlistContext>();
    const [toggle,setToggle]=useState( localStorage.getItem('isToggled') === 'true'||false)
    useEffect(() => {
    localStorage.setItem('isToggled', toggle.toString());
  }, [toggle]);
  const removeMovies= async (movieId:number)=>{
    try {
      await api.delete(`/movies/delete/${movieId}`);
    } catch (error) {
      console.error("Error removing movie:", error);
    }
  }
    function RemoveHandler(id:number){
        try{
          removeMovies(id)
          setWatchList((movies) => movies.filter((movie) => movie.id !== id));
        }
        catch(error){
          console.error(error)
        }   
    }
if (watchList.length === 0) {
  return (
    <div className="empty-watchlist">
      <h2>Your Watchlist is Empty</h2>
      <p>Add some movies first.</p>
    </div>
  );
}


  return(
    <div className={`page-container ${!toggle?"bright-watchlist":""}`}>
       <Link to="/"><i className="fa-solid fa-chevron-left go-top"></i>
     </Link> 
        <h2 className="watchlist-header">My watchlist</h2>
        <div className="movies-container">
        {watchList.map((movie)=>(
            <div className="card-container" key={movie.id}>
                <div className="image-contain">
                    <img src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                         alt={movie.title}/>
                </div>
                <div className="watchList-info">
                    <div className="watchlist-title">{movie.title}</div>
                    <div className="movie-rating">{movie.vote_average}</div>
                </div>
                <button className="remove-btn" onClick={()=>{
                    RemoveHandler(movie.id)
                }}>Remove</button>

            </div>
        ))}
        </div>
      
    </div>
  )   
 
}

export default WatchList;
