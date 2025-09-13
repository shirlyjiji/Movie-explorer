import logo from './logo.svg';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import './App.css';
import MovieList from './components/home';
import Header from './components/header';
import MyFavorites from './components/Favourites';
import React, { Suspense } from 'react';
import TopRated from './components/Toprated';
import NewReleases from './components/newreleases';
import MovieExplorer from './components/Movieexplorer';


export const API_KEY = "113f83ac11ad7586a1a5a828bdf51cb3";
export const BASE_URL = "https://api.themoviedb.org/3";
export const IMG_BASE = "https://image.tmdb.org/t/p/w500";

// / Lazy load SingleMovie
const SingleMovie = React.lazy(() => import('./components/singlemovie'));

function App() {
  return (
    <Router>
      <Appcontent />
    </Router>

  );
}

function Appcontent() {
  return (
    <div>
      <Header />

      <Suspense fallback={<div className="text-center mt-5">Loading page...</div>}>
        <Routes>
          <Route path='/' element={<MovieExplorer />} />
          <Route path="/favorites" element={<MyFavorites />} />
          <Route path="/movies/:id" element={<SingleMovie />} />
          <Route path="/top-rated" element={<TopRated />} />
          <Route path="/newreleases" element={<NewReleases />} />
          <Route path="/movielist" element={<MovieList />} />
        </Routes>
      </Suspense>

    </div>
  );
}

export default App;
