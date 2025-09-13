import { FaHeart, FaSearch, FaVideo, FaPlay } from "react-icons/fa";
import React, { useEffect, useState, useContext } from "react";
import { FavoritesContext } from '../Context/favContext';
import { useNavigate } from "react-router-dom";

function MovieList() {
    const [movies, setMovies] = useState([]);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [genre, setGenre] = useState("All Genres");
    const [year, setYear] = useState("All Years");
    const [currentPage, setCurrentPage] = useState(1);
    const moviesPerPage = 6;
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null); // ✅ track errors
    const [showModal, setShowModal] = useState(false);
    const [trailerMovie, setTrailerMovie] = useState(null);
    const [playing, setPlaying] = useState(false);
    const navigate = useNavigate();
    const { favorites, dispatch } = useContext(FavoritesContext);

    const toggleFavorite = (movieId) => {
        if (favorites.includes(movieId)) {
            dispatch({ type: "REMOVE_FAVORITE", payload: movieId });
        } else {
            dispatch({ type: "ADD_FAVORITE", payload: movieId });
        }
    };

    // Fetch movies with filters
    useEffect(() => {
        const controller = new AbortController();
        const signal = controller.signal;

        const fetchMovies = async () => {
            setLoading(true);
            setError(null);

            try {
                const url = new URL("http://localhost:5000/api/movies/filter");
                if (debouncedSearch) url.searchParams.append("q", debouncedSearch);
                if (genre && genre !== "All Genres") url.searchParams.append("genre", genre);
                if (year && year !== "All Years") url.searchParams.append("year", year);

                const res = await fetch(url, { signal });
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
                const data = await res.json();
                setMovies(data);
                setCurrentPage(1);
            } catch (err) {
                if (err.name !== "AbortError") setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchMovies();

        return () => controller.abort(); // abort on unmount
    }, [debouncedSearch, genre, year]);

    // Debounce search input
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedSearch(search), 500);
        return () => clearTimeout(handler);
    }, [search]);

    // Pagination
    const filteredMovies = movies.filter(movie =>
        movie.title.toLowerCase().includes(debouncedSearch.toLowerCase())
    );
    const indexOfLastMovie = currentPage * moviesPerPage;
    const indexOfFirstMovie = indexOfLastMovie - moviesPerPage;
    const currentMovies = filteredMovies.slice(indexOfFirstMovie, indexOfLastMovie);
    const totalPages = Math.ceil(filteredMovies.length / moviesPerPage);

    // Trailer modal
    const openTrailer = (movie) => { setTrailerMovie(movie); setShowModal(true); setPlaying(false); };
    const closeTrailer = () => { setShowModal(false); setTrailerMovie(null); setPlaying(false); };
    const togglePlay = () => setPlaying(!playing);

    return (
        <div >
            {/* Search & Filters */}
            <div className="p-5 d-flex gap-3">
                <div className="search-box position-relative">
                    <FaSearch style={{ position: "absolute", left: "15px", top: "33%", color: "#94a3b8" }} />
                    <input
                        type="text"
                        className="form-control ps-5"
                        placeholder="Search for movies"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                {/* Genre Dropdown */}
                <div className="dropdown">
                    <button className="btn btn-danger dropdown-toggle" data-bs-toggle="dropdown">{genre}</button>
                    <ul className="dropdown-menu">
                        {["All Genres", "Action", "Adventure", "Comedy", "Drama", "Thriller", "Horror"].map(g => (
                            <li key={g}><button className="dropdown-item" onClick={() => setGenre(g)}>{g}</button></li>
                        ))}
                    </ul>
                </div>

                {/* Year Dropdown */}
                <div className="dropdown">
                    <button className="btn btn-danger dropdown-toggle" data-bs-toggle="dropdown">{year}</button>
                    <ul className="dropdown-menu">
                        {["All Years", "2025", "2024", "2023", "2022", "2021"].map(y => (
                            <li key={y}><button className="dropdown-item" onClick={() => setYear(y)}>{y}</button></li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Loading & Error */}
            {loading && <div className="text-center mt-5"><div className="spinner-border text-danger" role="status"></div></div>}
            {error && <div className="text-center mt-5 text-danger">Error: {error}</div>}

            {/* Movies Grid */}
            {!loading && !error && currentMovies.length > 0 ? (
                <div className="row m-5">
                    {currentMovies.map(movie => (
                        <div key={movie._id} className="col-sm-4 mb-4">
                            <div className="card" id="movie-card"
                                style={{ width: "100%", position: "relative" }}>
                                {movie.poster_path ? (
                                    <img className="card-img-top" src={movie.poster_path} alt={movie.title} style={{ height: "500px", objectFit: "cover" }} />
                                ) : (
                                    <div style={{ height: "400px", background: "#ddd", display: "flex", alignItems: "center", justifyContent: "center" }}>No Image</div>
                                )}
                                <div className="card-body">
                                    <div className="d-flex justify-content-between mb-3">
                                        <p className="text-danger" style={{ fontWeight: "800" }}>{movie.release_date}</p>
                                        <p>⭐ {movie.rating}</p>
                                    </div>
                                    <h4 className="card-title" onClick={() => navigate(`/movies/${movie._id}`)} style={{ cursor: "pointer" }}>{movie.title}</h4>
                                    <p className="card-text">{movie.overview.split(" ").slice(0, 12).join(" ")}{movie.overview.split(" ").length > 12 && "..."}</p>
                                    <div className="d-flex justify-content-between mb-3">
                                        <button className="btn btn-danger"
                                            onClick={() => openTrailer(movie)}><FaVideo /> Watch Trailer</button>
                                        <FaHeart onClick={() => toggleFavorite(movie._id)} style={{
                                            right: "10px",
                                            top: "10px",
                                            position: "absolute",
                                            fontSize: "25px",
                                            cursor: "pointer",
                                            color: favorites.includes(movie._id) ? "red" : "white",
                                        }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (!loading && !error && <p className="text-center text-muted mt-5">No movies found.</p>)}

            {/* Pagination */}
            {totalPages > 1 && (
                <nav className="d-flex justify-content-center mb-5">
                    <ul className="custom-pagination">
                        <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}><button className="page-link" onClick={() => setCurrentPage(currentPage - 1)}>&lt;</button></li>
                        {Array.from({ length: totalPages }, (_, i) => (
                            <li key={i + 1} className={`page-item ${currentPage === i + 1 ? "active" : ""}`}><button className="page-link" onClick={() => setCurrentPage(i + 1)}>{i + 1}</button></li>
                        ))}
                        <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}><button className="page-link" onClick={() => setCurrentPage(currentPage + 1)}>&gt;</button></li>
                    </ul>
                </nav>
            )}

            {/* Trailer Modal */}
            {showModal && trailerMovie && (
                <div className="modal d-block"
                    tabIndex="-1" onClick={closeTrailer} >
                    <div className="modal-dialog modal-lg modal-dialog-centered"
                        onClick={e => e.stopPropagation()} >
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">{trailerMovie.title} - Trailer</h5>
                                <button type="button" className="btn-close" onClick={closeTrailer}></button>
                            </div>
                            <div className="modal-body text-center" style={{ backgroundColor: "#1e293b" }}>
                                {!playing ? (
                                    <div style={{ position: "relative", display: "inline-block" }}>
                                        <img src={trailerMovie.poster_path} alt={trailerMovie.title} style={{ width: "700px", maxHeight: "400px", objectFit: "cover" }} />
                                        <div onClick={togglePlay} style={{
                                            position: "absolute",
                                            top: "50%",
                                            left: "50%",
                                            transform: "translate(-50%, -50%)",
                                            fontSize: "48px",
                                            color: "#fff",
                                            cursor: "pointer",
                                            backgroundColor: "rgba(0,0,0,0.5)",
                                            borderRadius: "50%",
                                            padding: "20px"
                                        }}><FaPlay /></div>
                                    </div>
                                ) : (
                                    <iframe
                                        width="100%"
                                        height="400"
                                        src={trailerMovie.trailer_url || "https://www.youtube.com/embed/AzCAwdp1uIQ?si=c-TDhH1SET70apBx"}
                                        title="YouTube video player"
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        referrerPolicy="strict-origin-when-cross-origin"
                                        allowFullScreen
                                    ></iframe>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MovieList;
