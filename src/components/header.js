import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';


import logo from '../images/logo1.png';
function Header() {
    return (

        <div >
            <header className='menubox'>
                <Link to='/'>
                    <img src={logo} alt="logo" style={{ width: "160px", height: "140px" ,
                        padding:"20px", objectFit:"cover"}} />
                </Link>

                <nav className="menu-box1">
                    <Link to="/" className="nav-links">Movie List</Link>
                    <Link to="/favorites" className="nav-links">Favorites</Link>
                    <Link to="/top-rated" className="nav-links">Top Rated</Link>
                    <Link to="/newreleases" className="nav-links">New Releases</Link>
                </nav>

            </header>
        </div>
    )
}
export default Header;