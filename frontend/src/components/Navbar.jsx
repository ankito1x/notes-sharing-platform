import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiUpload, FiGrid, FiHome, FiShield } from 'react-icons/fi';
import './Navbar.css';

const Navbar = () => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="navbar-brand">
                    <span className="brand-icon">📚</span>
                    <span className="brand-text">EduShare</span>
                </Link>

                <div className="navbar-links">
                    <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
                        <FiHome size={16} /> Home
                    </Link>
                    {user && !isAdmin && (
                        <>
                            <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
                                <FiGrid size={16} /> Browse
                            </Link>
                            <Link to="/upload" className={`nav-link ${isActive('/upload') ? 'active' : ''}`}>
                                <FiUpload size={16} /> Upload
                            </Link>
                        </>
                    )}
                    {isAdmin && (
                        <Link to="/admin" className={`nav-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}>
                            <FiShield size={16} /> Admin Panel
                        </Link>
                    )}
                </div>

                <div className="navbar-actions">
                    {!user ? (
                        <>
                            <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
                            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
                        </>
                    ) : (
                        <div className="user-menu">
                            <div className="user-avatar">{user.name?.[0]?.toUpperCase()}</div>
                            <span className="user-name">{user.name}</span>
                            <button onClick={handleLogout} className="btn btn-outline btn-sm">
                                <FiLogOut size={15} /> Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
