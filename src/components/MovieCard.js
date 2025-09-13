import React, { useContext, useState } from "react";
import { IMG_BASE, API_KEY, BASE_URL } from "../App";
import { FaStar, FaPlay, FaHeart } from "react-icons/fa";
import { FavoritesContext } from "../Context/favContext";
import axios from "axios";

export default function MovieCard({ movie, onClick }) {
    const { favorites, dispatch } = useContext(FavoritesContext);
    const isLiked = favorites.some(f => f.id === movie.id);

    const [loadingPoster, setLoadingPoster] = useState(true);
    const [trailerKey, setTrailerKey] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const toggleLike = () => {
        if (isLiked) {
            dispatch({ type: "REMOVE_FAVORITE", payload: movie.id });
        } else {
            dispatch({ type: "ADD_FAVORITE", payload: movie });
        }
    };

    const openTrailer = async (e) => {
        e.stopPropagation();
        try {
            const res = await axios.get(`${BASE_URL}/movie/${movie.id}/videos?api_key=${API_KEY}`);
            const videos = res.data.results || [];
            const trailer = videos.find(v => v.site === "YouTube" && v.type === "Trailer") || videos[0];
            if (trailer) {
                setTrailerKey(trailer.key);
                setIsModalOpen(true);
            } else {
                alert("Trailer not available!");
            }
        } catch (err) {
            console.error("Failed to fetch trailer", err);
            alert("Failed to fetch trailer");
        }
    };

    return (
        <>
            <div className="movie-card" style={{ width: "100%", position: "relative", cursor: "pointer" }}
                onClick={() => onClick(movie.id)}
            >
                {/* Poster */}
                {movie.poster_path ? (
                    <img
                        src={`${IMG_BASE}${movie.poster_path}`}
                        alt={movie.title}
                        className="card-img-top"
                        style={{ height: "500px", objectFit: "cover" }}
                        onLoad={() => setLoadingPoster(false)}
                    />
                ) : (
                    <div
                        style={{
                            height: "500px",
                            background: "#ddd",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        No Image
                    </div>
                )}

                {/* Favorite Icon */}
                <FaHeart
                    onClick={(e) => {
                        e.stopPropagation();
                        toggleLike();
                    }}
                    style={{
                        right: "20px",
                        top: "20px",
                        position: "absolute",
                        fontSize: "25px",
                        cursor: "pointer",
                        color: isLiked ? "red" : "white",
                    }}
                    title={isLiked ? "Remove from favourites" : "Add to favourites"}
                />

                {/* Card Body */}
                <div className="card-body">
                    {/* Year + Rating */}
                    <div className="d-flex justify-content-between m-3">
                        <p className="text-danger" style={{ fontWeight: "800" }}>
                            {movie.release_date?.slice(0, 4) || "N/A"}
                        </p>
                        <p>
                            ⭐ {movie.vote_average?.toFixed(1) || "0.0"}
                        </p>
                    </div>

                    {/* Title */}
                    <h5 className="card-title text-light mb-2">{movie.title}</h5>

                    {/* Overview */}
                    <p className="card-text text-light">
                        {movie.overview?.split(" ").slice(0, 12).join(" ")}
                        {movie.overview?.split(" ").length > 12 && "..."}
                    </p>

                    {/* Watch Trailer */}
                    <button
                        onClick={openTrailer}
                        className="btn btn-danger w-100 d-flex align-items-center justify-content-center gap-2"
                    >
                        <FaPlay /> Watch Trailer
                    </button>
                </div>
            </div>

            {/* Trailer Modal */}
            {isModalOpen && trailerKey && (
                <div className="modal d-block" tabIndex="-1" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-dialog modal-lg modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">{movie.title} - Trailer</h5>
                                <button type="button" className="btn-close" onClick={() => setIsModalOpen(false)}></button>
                            </div>
                            <div className="modal-body text-center" style={{ backgroundColor: "#1e293b" }}>
                                <iframe
                                    width="100%"
                                    height="400"
                                    src={`https://www.youtube.com/embed/${trailerKey}`}
                                    title={`${movie.title} Trailer`}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                ></iframe>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
