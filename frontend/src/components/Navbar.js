import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="mark">&#128214;</span>
        The Reading Room
      </div>

      <div className="navbar-links">
        {user && user.role === 'admin' && (
          <>
            <NavLink to="/admin" end>
              Dashboard
            </NavLink>
            <NavLink to="/admin/books">Manage Books</NavLink>
            <span className="navbar-tag">Admin</span>
          </>
        )}

        {user && user.role === 'user' && (
          <>
            <NavLink to="/books" end>
              Browse Books
            </NavLink>
            <NavLink to="/my-books">My Books</NavLink>
          </>
        )}

        {user ? (
          <button onClick={handleLogout}>Logout</button>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
