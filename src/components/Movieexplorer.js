// src/components/MovieExplorer.jsx
import React, { useEffect, useState, useRef, useCallback } from "react";
import axios from "axios";
import { API_KEY, BASE_URL } from "../App";
import useDebounce from "../Hooks/useDebounce";
import MovieCard from "./MovieCard";
import Spinner from "./spinner";
import { useNavigate } from "react-router-dom";

export default function MovieExplorer() {
    const navigate = useNavigate();

    const [movies, setMovies] = useState([]);
    const [query, setQuery] = useState("");
    const debouncedQuery = useDebounce(query, 600);

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [year, setYear] = useState("");
    const [genreId, setGenreId] = useState("");

    const sentinelRef = useRef();
    const abortRef = useRef(null);

    const allowedGenres = [
        { id: 16, name: "Animation" },
        { id: 35, name: "Comedy" },
        { id: 25, name: "Horror" },
        { id: 10751, name: "Family" },
    ];

    const fetchMovies = useCallback(async (opts = { append: false }) => {
        if (abortRef.current) {
            try { abortRef.current.abort(); } catch (e) { }
        }
        const controller = new AbortController();
        abortRef.current = controller;
        setLoading(true);
        setError(null);

        try {
            let endpoint = "";
            if (debouncedQuery) {
                endpoint = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${debouncedQuery}&page=${page}`;
            } else {
                endpoint = `${BASE_URL}/discover/movie?api_key=${API_KEY}&sort_by=popularity.desc&page=${page}`;
                if (year) endpoint += `&year=${year}`;
                if (genreId) endpoint += `&with_genres=${genreId}`;
            }

            const res = await axios.get(endpoint, { signal: controller.signal });
            let results = res.data.results || [];
            setTotalPages(res.data.total_pages || 1);

            results = results.filter(movie =>
                movie.genre_ids?.some(id => allowedGenres.map(g => g.id).includes(id))
            );

            setMovies(prev => opts.append ? [...prev, ...results] : results);
        } catch (err) {
            if (err?.code !== "ERR_CANCELED" && err?.name !== "CanceledError") {
                setError("Failed to load movies");
                console.error(err);
            }
        } finally {
            setLoading(false);
            abortRef.current = null;
        }
    }, [debouncedQuery, page, year, genreId]);

    useEffect(() => { setPage(1); }, [debouncedQuery, year, genreId]);

    useEffect(() => {
        fetchMovies({ append: page > 1 });
        return () => { if (abortRef.current) abortRef.current.abort(); }
    }, [fetchMovies, page]);

    useEffect(() => {
        const node = sentinelRef.current;
        if (!node) return;
        const io = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (entry.isIntersecting && !loading && page < totalPages) {
                    setPage(p => p + 1);
                }
            }
        }, { rootMargin: "400px" });
        io.observe(node);
        return () => io.disconnect();
    }, [loading, page, totalPages]);

    const openMovie = (id) => navigate(`/movies/${id}`);

    return (
        <div className="explorer-wrap">
            <header className="explorer-header mb-4">
                <h1 className="text-2xl font-bold mb-3">🎬 Movie Explorer</h1>
                <div className="filters flex gap-4 flex-wrap">
                    {/* Search */}
                    <input
                        className="search-input px-3 py-2 rounded  text-dark border border-gray-700"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Search movies..."
                    />

                    {/* Year filter */}
                    <select
                        value={year}
                        onChange={e => setYear(e.target.value)}
                        className="px-3 py-2 rounded bg-danger text-light "
                    >
                        <option value="">All years</option>
                        {Array.from({ length: 20 }).map((_, i) => {
                            const y = (new Date()).getFullYear() - i;
                            return <option key={y} value={y}>{y}</option>;
                        })}
                    </select>

                    {/* Genre filter */}
                    <select
                        value={genreId}
                        onChange={e => setGenreId(e.target.value)}
                        className="px-3 py-2 rounded bg-danger text-light"
                    >
                        <option value="">All genres</option>
                        {allowedGenres.map(g => (
                            <option key={g.id} value={g.id}>{g.name}</option>
                        ))}
                    </select>
                </div>
            </header>

            {error && <div className="empty-state">{error}</div>}
            {!error && !loading && movies.length === 0 && (
                <div className="empty-state">
                    No results{debouncedQuery ? ` for "${debouncedQuery}"` : ""}.
                </div>
            )}

            <main className="movie-grid grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {movies.map(m => (
                    <MovieCard
                        key={m.id}
                        movie={m}
                        // onClick={openMovie}
                        // onTrailer={openTrailer}
                        onClick={openMovie}
                    />
                ))}
                {loading && page === 1 && Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="skeleton-card bg-gray-800 rounded-lg p-4">
                        <div className="skeleton h-64 w-full mb-4 bg-gray-700 rounded"></div>
                        <div className="skeleton h-6 w-3/4 mb-2 bg-gray-700 rounded"></div>
                        <div className="skeleton h-4 w-1/2 bg-gray-700 rounded"></div>
                    </div>
                ))}
            </main>

            <div className="pagination flex justify-center items-center gap-4 mt-6">
                <button
                    disabled={page <= 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    className="px-3 py-1 bg-gray-800 text-white rounded disabled:opacity-50"
                >
                    Prev
                </button>
                <span>Page {page} / {totalPages}</span>
                <button
                    disabled={page >= totalPages}
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    className="px-3 py-1 bg-gray-800 text-white rounded disabled:opacity-50"
                >
                    Next
                </button>
            </div>

            <div ref={sentinelRef} style={{ height: 1 }} />
            {loading && page > 1 && <Spinner text="Loading more..." />}
        </div>
    );
}
