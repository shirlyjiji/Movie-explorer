// src/components/NewReleases.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_KEY, BASE_URL } from "../App";
import MovieCard from "./MovieCard";
import Spinner from "./spinner";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

function NewReleases() {
    const navigate = useNavigate();
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const allowedGenres = [16, 35, 25, 10751]; // Animation, Comedy, Horror, Family

    useEffect(() => {
        const fetchNewReleases = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await axios.get(
                    `${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=en-US&page=1`
                );

                // filter only allowed genres
                const filtered = res.data.results.filter(movie =>
                    movie.genre_ids?.some(id => allowedGenres.includes(id))
                );

                setMovies(filtered);
            } catch (err) {
                console.error(err);
                setError("Failed to load new releases");
            } finally {
                setLoading(false);
            }
        };

        fetchNewReleases();
    }, []);

    const openMovie = (id) => navigate(`/movies/${id}`);

    return (
        <div className="newreleases-wrap">
            <h1 className="text-light font-bold p-5">🆕 New Releases</h1>

            {error && <div className="empty-state">{error}</div>}
            {loading && <Spinner text="Loading new releases..." />}
            {!loading && movies.length === 0 && (
                <div className="empty-state">No new releases found.</div>
            )}

            <motion.div
                className="movie-grid grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                {movies.map(m => (
                    <MovieCard
                        key={m.id}
                        movie={m}
                        onClick={() => openMovie(m.id)}
                    />
                ))}
            </motion.div>
        </div>
    );
}

export default NewReleases;
