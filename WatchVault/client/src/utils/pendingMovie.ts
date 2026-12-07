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
  if (!watchList.some((savedMovie) => savedMovie.id === movie.id)) {
    localStorage.setItem("watchList", JSON.stringify([...watchList, movie]));
  }
  localStorage.removeItem("pendingMovie");
};
