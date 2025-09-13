import React, { useContext, useState, useEffect } from "react";
import { FavoritesContext } from "../Context/favContext";
import MovieCard from "./MovieCard";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_KEY, BASE_URL, IMG_BASE } from "../App";
import { FaPlay } from "react-icons/fa";

function MyFavorites() {
    const { favorites } = useContext(FavoritesContext);
    const navigate = useNavigate();

    // Trailer Modal State
    const [selectedMovie, setSelectedMovie] = useState(null);
    const [trailerKey, setTrailerKey] = useState(null);

    // Fetch trailer when a movie is selected
    useEffect(() => {
        if (!selectedMovie) return;

        const fetchTrailer = async () => {
            try {
                const res = await axios.get(
                    `${BASE_URL}/movie/${selectedMovie.id}/videos?api_key=${API_KEY}`
                );
                const videos = res.data.results || [];
                const trailer =
                    videos.find(v => v.site === "YouTube" && v.type === "Trailer") || videos[0];
                setTrailerKey(trailer ? trailer.key : null);
            } catch (e) {
                console.error("Failed to fetch trailer", e);
                setTrailerKey(null);
            }
        };
        fetchTrailer();
    }, [selectedMovie]);

    if (!favorites || favorites.length === 0) {
        return (
            <div className="text-center mt-5">
                <h2 className="text-light">No favorites yet!</h2>
            </div>
        );
    }

    return (
        <div className="container py-4">
            <h2 className="text-light mb-4">My Favorites</h2>
            <div className="row g-4 ">
                {favorites.map((movie) => (
                    <div key={movie.id} className="col-6 col-md-4 col-lg-3 ">
                        <div className="card bg-dark text-light h-100 shadow-sm border-0">
                            {/* Poster */}
                            <img
                                src={movie.poster_path ? `${IMG_BASE}${movie.poster_path}` : "/no-image.png"}
                                alt={movie.title}
                                className="card-img-top rounded"
                                style={{ height: "350px", objectFit: "cover" }}
                            />

                            {/* Card Body */}
                            <div className="card-body d-flex flex-column">
                                <h5 className="card-title text-truncate">{movie.title}</h5>
                                <p className="card-text text-secondary mb-2">
                                    ⭐ {movie.vote_average} | {movie.release_date?.slice(0, 4)}
                                </p>

                                {/* Buttons */}
                                <div className="mt-auto d-flex flex-column gap-2">
                                    <button
                                        className="btn btn-outline-light btn-sm"
                                        onClick={() => navigate(`/movies/${movie.id}`)}
                                    >
                                        ℹ️ Details
                                    </button>
                                    <button
                                        className="btn btn-danger btn-sm"
                                        data-bs-toggle="modal"
                                        data-bs-target="#favTrailerModal"
                                        onClick={() => setSelectedMovie(movie)}
                                    >
                                        <FaPlay/> Trailer
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Trailer Modal */}
            {selectedMovie && (
                <div
                    className="modal fade"
                    id="favTrailerModal"
                    tabIndex="-1"
                    aria-labelledby="favTrailerModalLabel"
                    aria-hidden="true"
                >
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content bg-dark text-light">
                            <div className="modal-header border-secondary">
                                <h5 className="modal-title" id="favTrailerModalLabel">
                                    {selectedMovie.title} - Trailer
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    data-bs-dismiss="modal"
                                    aria-label="Close"
                                    onClick={() => setTrailerKey(null)}
                                ></button>
                            </div>
                            <div className="modal-body">
                                {trailerKey ? (
                                    <div className="ratio ratio-16x9">
                                        <iframe
                                            src={`https://www.youtube.com/embed/${trailerKey}`}
                                            title={`${selectedMovie.title} Trailer`}
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        ></iframe>
                                    </div>
                                ) : (
                                    <p>No trailer available for this movie.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MyFavorites;
