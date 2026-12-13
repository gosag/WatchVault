import { useState, useEffect, useCallback, useRef } from 'react'
import type { CSSProperties } from 'react'
import { useOutletContext } from 'react-router-dom'
import './App.css'
import Card from './Components/Card/Card.js'
import Header from './Components/Header.jsx/Header.js'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { useInfiniteScroll } from './hooks/useInfiniteScroll.js'
import type { WatchlistContext } from './Components/Layouts/RootLayout.js'

/* -------------------------------------------------------------------------- */
/*  Types & config                                                            */
/* -------------------------------------------------------------------------- */

type Movie = {
  id: number
  title: string
  poster_path: string
  release_date: string
  vote_average: number
}

type NowPlayingResponse = {
  page: number
  total_pages: number
  total_results?: number
  results: Movie[]
}

const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY as string | undefined
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:3001'

const PAGE_SIZE = 20 // TMDB returns 20 results per page
const INITIAL_SKELETONS = 18
const MORE_SKELETONS = 6
const BACK_TO_TOP_AFTER_VIEWPORTS = 2

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

async function fetchNowPlaying(page: number, signal?: AbortSignal): Promise<NowPlayingResponse> {
  if (!TMDB_API_KEY) {
    throw new Error('The TMDB API key is missing. Add VITE_TMDB_API_KEY to your .env file, then restart the dev server.')
  }
  const res = await fetch(
    `https://api.themoviedb.org/3/movie/now_playing?api_key=${TMDB_API_KEY}&page=${page}`,
    signal ? { signal } : undefined
  )
  if (!res.ok) throw new Error(`The movie database responded with status ${res.status}.`)
  return res.json()
}

const isAbortError = (err: unknown) => err instanceof DOMException && err.name === 'AbortError'

function toErrorMessage(err: unknown) {
  if (err instanceof TypeError) return "Can't reach the movie database. Check your connection and try again."
  if (err instanceof Error) return err.message
  return 'Something went wrong. Try again in a moment.'
}

function readStoredToggle() {
  try {
    return localStorage.getItem('isToggled') === 'true'
  } catch {
    return false
  }
}

/* -------------------------------------------------------------------------- */
/*  Loading placeholder (defined outside App so it isn't re-created per render) */
/* -------------------------------------------------------------------------- */

function MovieSkeleton() {
  return (
    <li className="movie-slot" aria-hidden="true">
      <div className="card">
        <div className="inner-card-container skeleton-container">
          <Skeleton width={160} height={240} borderRadius={12} />
          <Skeleton width={150} height={22} />
          <Skeleton width={100} height={18} />
          <Skeleton width={84} height={37} borderRadius={20} />
        </div>
      </div>
    </li>
  )
}

/* -------------------------------------------------------------------------- */
/*  App                                                                       */
/* -------------------------------------------------------------------------- */

function App() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [totalResults, setTotalResults] = useState(0)
  const [nextPage, setNextPage] = useState(2) // page 1 is loaded by the initial effect
  const [loading, setLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [showTop, setShowTop] = useState(false)
  const [isToggled, setIsToggled] = useState(readStoredToggle)
  const [searchValue, setSearchValue] = useState('')
  const { watchList, setWatchList } = useOutletContext<WatchlistContext>()

  const moreController = useRef<AbortController | null>(null)
  const isSearching = searchValue.length > 0

  /* ---- First page ------------------------------------------------------- */
  useEffect(() => {
    const controller = new AbortController()

    const loadFirstPage = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await fetchNowPlaying(1, controller.signal)
        setMovies(data.results ?? [])
        setTotalResults(data.total_results ?? 0)
        setNextPage(2)
        setHasMore(data.page < data.total_pages)
      } catch (err) {
        if (isAbortError(err)) return
        setError(toErrorMessage(err))
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadFirstPage()
    return () => controller.abort()
  }, [reloadKey])

  /* ---- Subsequent pages (infinite scroll) ------------------------------- */
  const loadMoreMovies = useCallback(async () => {
    if (loading || !hasMore) return

    const controller = new AbortController()
    moreController.current = controller

    try {
      setLoading(true)
      setError(null)
      const data = await fetchNowPlaying(nextPage, controller.signal)
      const incoming = data.results ?? []

      if (incoming.length > 0) {
        // TMDB can repeat a title across pages while the list shifts, so de-dupe by id.
        setMovies((prev) => {
          const seen = new Set(prev.map((m) => m.id))
          return [...prev, ...incoming.filter((m) => !seen.has(m.id))]
        })
        setNextPage((p) => p + 1)
        setHasMore(data.page < data.total_pages)
      } else {
        setHasMore(false)
      }
    } catch (err) {
      if (isAbortError(err)) return
      setError(toErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [nextPage, loading, hasMore])

  useEffect(() => () => moreController.current?.abort(), [])

  // Pausing the observer while an error is showing prevents a failed request from retrying in a loop.
  const sentinelRef = useInfiniteScroll(loadMoreMovies, hasMore && !error, loading, {
    threshold: 0.1,
    rootMargin: '200px', // start loading 200px before the bottom
  })

  const handleRetry = () => {
    if (movies.length === 0) {
      setReloadKey((k) => k + 1)
    } else {
      void loadMoreMovies()
    }
  }

  /* ---- Back-to-top visibility ------------------------------------------- */
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > window.innerHeight * BACK_TO_TOP_AFTER_VIEWPORTS)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  /* ---- Backend health ping ---------------------------------------------- */
  useEffect(() => {
    fetch(`${API_BASE}/health`)
      .then((res) => res.json())
      .then((data) => console.log(data.status))
      .catch(() => console.log('Health check failed'))
  }, [])

  /* ---- Persist theme ----------------------------------------------------- */
  useEffect(() => {
    try {
      localStorage.setItem('isToggled', String(isToggled))
    } catch {
      /* storage unavailable (private mode) – theme just won't persist */
    }
  }, [isToggled])

  /* ---- Derived UI state --------------------------------------------------- */
  const showGrid = !isSearching
  const isEmpty = showGrid && !loading && !error && movies.length === 0
  const reachedEnd = showGrid && !hasMore && !error && movies.length > 0
  const skeletonCount = movies.length === 0 ? INITIAL_SKELETONS : MORE_SKELETONS

  return (
    <div className={`bigger-container${isToggled ? ' dim-light' : ''}`}>
      <Header
        isToggled={isToggled}
        setIsToggled={setIsToggled}
        movies={movies}
        searchValue={searchValue}
        setSearchValue={setSearchValue}
        headerWatchList={watchList.map((movie) => ({
          ...movie,
          release_date: movie.release_date ?? '',
        }))}
        setHeaderWatchList={(next) => {
          setWatchList((prev) => {
            const moviesForHeader = prev.map((movie) => ({
              ...movie,
              release_date: movie.release_date ?? '',
            }))
            return typeof next === 'function' ? next(moviesForHeader) : next
          })
        }}
      />

      {showGrid && (
        <section className="hero" aria-labelledby="page-title">
          <h1 id="page-title" className="hero-title">Now playing</h1>
          <p className="hero-sub">
            {totalResults > 0
              ? `${totalResults.toLocaleString()} films in theaters.`
              : 'Everything in theaters right now.'}{' '}
            Save the ones you want to see to your watchlist.
          </p>
        </section>
      )}

      <main className="content" aria-busy={loading}>
        <p className="sr-only" role="status">
          {loading ? 'Loading movies…' : ''}
        </p>

        {showGrid && (
          <SkeletonTheme
            baseColor={isToggled ? '#2b1a1f' : '#e9e2f6'}
            highlightColor={isToggled ? '#402830' : '#f8f5ff'}
          >
            <ul className="box-wrapper">
              {movies.map((movie, index) => (
                <li
                  key={movie.id}
                  // Only the first page gets the one-time reveal; later pages simply appear.
                  className={`movie-slot${index < PAGE_SIZE ? ' is-intro' : ''}`}
                  style={{ '--i': index } as CSSProperties}
                >
                  <Card
                    tryMovie={movie}
                    watchList={watchList}
                    setWatchList={setWatchList}
                    isToggled={isToggled}
                  />
                </li>
              ))}

              {/* Skeletons live in the same grid so new rows flow naturally */}
              {loading &&
                Array.from({ length: skeletonCount }, (_, i) => <MovieSkeleton key={`skeleton-${i}`} />)}
            </ul>
          </SkeletonTheme>
        )}

        {/* Infinite-scroll sentinel */}
        {showGrid && hasMore && <div ref={sentinelRef} className="sentinel" aria-hidden="true" />}

        {error && showGrid && (
          <div className="status" role="alert">
            <h2 className="status-title">
              {movies.length === 0 ? "Couldn't load movies" : "Couldn't load more movies"}
            </h2>
            <p className="status-text">{error}</p>
            <button type="button" className="btn btn-primary" onClick={handleRetry}>
              Try again
            </button>
          </div>
        )}

        {isEmpty && (
          <div className="status">
            <h2 className="status-title">No movies to show yet</h2>
            <p className="status-text">The list came back empty. Refresh it to check again.</p>
            <button type="button" className="btn btn-primary" onClick={handleRetry}>
              Refresh list
            </button>
          </div>
        )}

        {reachedEnd && (
          <div className="status">
            <h2 className="status-title">You're all caught up</h2>
            <p className="status-text">You've seen every film in theaters right now.</p>
            <button type="button" className="btn btn-ghost" onClick={scrollToTop}>
              Back to top
            </button>
          </div>
        )}
      </main>

      <button
        type="button"
        className={`go-top${showTop ? ' is-visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Back to top"
      >
        <i className="fa-solid fa-chevron-up" aria-hidden="true"></i>
      </button>
    </div>
  )
}

export default App