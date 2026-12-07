import api from "../../service/axios.js";

export type WatchlistMovie = {
  id: number;
  title: string;
  poster_path: string;
  release_date?: string;
  vote_average: number;
};

export const savedPendingMovie = async (movie: WatchlistMovie) => {
  await api.post("/movies/add", movie);

  const savedWatchlist = localStorage.getItem("watchList");
  const watchList: WatchlistMovie[] = savedWatchlist
    ? JSON.parse(savedWatchlist)
    : [];
  const updatedWatchList = watchList.some((savedMovie) => savedMovie.id === movie.id)
    ? watchList
    : [...watchList, movie];
  localStorage.setItem("watchList", JSON.stringify(updatedWatchList));
  window.dispatchEvent(new CustomEvent("watchlist-updated", { detail: updatedWatchList }));
  localStorage.removeItem("pendingMovie");
};
