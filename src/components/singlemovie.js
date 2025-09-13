import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { API_KEY, BASE_URL, IMG_BASE } from "../App";
import Spinner from "./spinner";
import { FavoritesContext } from "../Context/favContext";
import { FaHeart } from "react-icons/fa";

export default function SingleMovie() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [trailerKey, setTrailerKey] = useState(null);
    const [error, setError] = useState(null);

    const { favorites, dispatch } = useContext(FavoritesContext);

    useEffect(() => {
        let canceled = false;
        setLoading(true);
        setError(null);

        const fetchMovie = async () => {
            try {
                const res = await axios.get(`${BASE_URL}/movie/${id}?api_key=${API_KEY}`);
                if (!canceled) setMovie(res.data);
            } catch (e) {
                if (!canceled) setError("Failed to load movie details.");
                console.error(e);
            } finally {
                if (!canceled) setLoading(false);
            }
        };
        fetchMovie();
        return () => { canceled = true; };
    }, [id]);

    useEffect(() => {
        let canceled = false;
        const fetchTrailer = async () => {
            try {
                const res = await axios.get(`${BASE_URL}/movie/${id}/videos?api_key=${API_KEY}`);
                if (canceled) return;
                const videos = res.data.results || [];
                const trailer = videos.find(v => v.site === "YouTube" && v.type === "Trailer") || videos[0];
                if (trailer) setTrailerKey(trailer.key);
            } catch (e) { console.error("Trailer fetch error:", e); }
        };
        fetchTrailer();
        return () => { canceled = true; };
    }, [id]);

    if (loading) return <div className="loading-container"><Spinner /></div>;
    if (error) return <div className="error-message">{error}</div>;
    if (!movie) return <div className="error-message">Movie not found.</div>;

    const isFav = favorites.some(m => m.id === movie.id);

    const toggleFav = () => {
        if (isFav) {
            dispatch({ type: "REMOVE_FAVORITE", payload: movie.id });
        } else {
            dispatch({ type: "ADD_FAVORITE", payload: movie });
        }
    };

    return (
        <div className="single-movie-wrap container py-5">
            {/* Back Button */}
            <button className="btn btn-outline-light mb-4" onClick={() => navigate(-1)}>
                ← Back
            </button>

            <div className="row g-4 align-items-center bg-dark text-light rounded shadow-lg p-4">
                {/* Poster Section */}
                <div className="col-md-4 text-center">
                    <div className="card bg-transparent border-0 position-relative">
                        <img
                            src={movie.poster_path ? `${IMG_BASE}${movie.poster_path}` : "/no-image.png"}
                            alt={movie.title}
                            className="img-fluid rounded shadow-lg"
                        />

                        {/* Like/Unlike Heart Button */}
                        <FaHeart
                            onClick={toggleFav}
                            size={28}
                            style={{
                                position: "absolute",
                                top: "10px",
                                right: "10px",
                                cursor: "pointer",
                                color: isFav ? "red" : "white"
                            }}
                            title={isFav ? "Remove from favourites" : "Add to favourites"}
                        />
                    </div>
                </div>

                {/* Details Section */}
                <div className="col-md-8">
                    <h2 className="fw-bold display-5 mb-3">
                        {movie.title}{" "}
                        <span className="text-danger">
                            ({movie.release_date?.slice(0, 4)})
                        </span>
                    </h2>

                    <div className="d-flex flex-wrap align-items-center mb-4">
                        <span className="badge bg-warning text-dark fs-6 me-3">
                            ⭐ {movie.vote_average}
                        </span>
                        <span className="fst-italic text-secondary">
                            {movie.genres?.map(g => g.name).join(", ")}
                        </span>
                    </div>

                    <div className="d-flex gap-3 mb-4">
                        {trailerKey && (
                            <button
                                className="btn btn-primary px-4"
                                data-bs-toggle="modal"
                                data-bs-target="#trailerModal"
                            >
                                🎬 Watch Trailer
                            </button>
                        )}
                    </div>

                    <p className="lead mb-3">{movie.overview}</p>
                    <p className="fw-semibold">
                        <strong>Runtime:</strong> {movie.runtime} min
                    </p>
                </div>
            </div>

            {/* Trailer Modal */}
            {trailerKey && (
                <div
                    className="modal fade"
                    id="trailerModal"
                    tabIndex="-1"
                    aria-labelledby="trailerModalLabel"
                    aria-hidden="true"
                >
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content bg-dark text-light">
                            <div className="modal-header border-secondary">
                                <h5 className="modal-title" id="trailerModalLabel">
                                    {movie.title} - Trailer
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    data-bs-dismiss="modal"
                                    aria-label="Close"
                                ></button>
                            </div>
                            <div className="modal-body">
                                <div className="ratio ratio-16x9">
                                    <iframe
                                        src={`https://www.youtube.com/embed/${trailerKey}`}
                                        title={`${movie.title} Trailer`}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    ></iframe>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
