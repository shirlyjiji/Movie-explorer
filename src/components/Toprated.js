// src/components/TopRated.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_KEY, BASE_URL } from "../App";
import MovieCard from "./MovieCard";
import Spinner from "./spinner";
import { useNavigate } from "react-router-dom";

function TopRated() {
    const navigate = useNavigate();
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const allowedGenres = [16, 35, 25, 10751]; // Animation, Comedy, Horror, Family

    useEffect(() => {
        const fetchTopRated = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await axios.get(
                    `${BASE_URL}/movie/top_rated?api_key=${API_KEY}&language=en-US&page=1`
                );

                // filter only allowed genres
                const filtered = res.data.results.filter(movie =>
                    movie.genre_ids?.some(id => allowedGenres.includes(id))
                );

                setMovies(filtered);
            } catch (err) {
                console.error(err);
                setError("Failed to load top rated movies");
            } finally {
                setLoading(false);
            }
        };

        fetchTopRated();
    }, []);

    const openMovie = (id) => navigate(`/movies/${id}`);

    return (
        <div className="toprated-wrap">
            <h2 className="text-danger font-bold m-5" style={{textAlign:"center"}} >⭐ Top Rated Movies</h2>

            {error && <div className="empty-state">{error}</div>}
            {loading && <Spinner text="Loading top rated..." />}
            {!loading && movies.length === 0 && (
                <div className="empty-state">No top rated movies found.</div>
            )}

            <div className="movie-grid grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {movies.map(m => (
                    <MovieCard
                        key={m.id}
                        movie={m}
                        onClick={() => openMovie(m.id)}
                    />
                ))}
            </div>
        </div>
    );
}

export default TopRated;
