import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { Outlet } from "react-router-dom";
import type { WatchlistMovie } from "../../utils/pendingMovie.js";

export type WatchlistContext = {
  watchList: WatchlistMovie[];
  setWatchList: Dispatch<SetStateAction<WatchlistMovie[]>>;
};

export default function RootLayout() {
  const [watchList, setWatchList] = useState<WatchlistMovie[]>(() => {
    const saved = localStorage.getItem("watchList");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("watchList", JSON.stringify(watchList));
  }, [watchList]);

  useEffect(() => {
    const syncWatchList = (event: Event) => {
      const { detail } = event as CustomEvent<WatchlistMovie[]>;
      setWatchList(detail);
    };

    window.addEventListener("watchlist-updated", syncWatchList);
    return () => window.removeEventListener("watchlist-updated", syncWatchList);
  }, []);

  return (
    <div>
      <Outlet context={{ watchList, setWatchList }} />
    </div>
  );
}