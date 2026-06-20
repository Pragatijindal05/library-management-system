import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Loader from '../components/Loader';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [booksRes, borrowsRes] = await Promise.all([
          api.get('/books'),
          api.get('/borrow/all'),
        ]);

        const books = booksRes.data;
        const borrows = borrowsRes.data;

        const totalCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
        const availableCopies = books.reduce((sum, b) => sum + b.availableCopies, 0);
        const activeBorrows = borrows.filter((r) => r.status === 'borrowed');
        const overdue = activeBorrows.filter((r) => new Date(r.dueDate) < new Date());

        setStats({
          totalTitles: books.length,
          totalCopies,
          availableCopies,
          borrowedCopies: totalCopies - availableCopies,
          activeBorrows: activeBorrows.length,
          overdue: overdue.length,
        });
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Overview</div>
          <h1>Admin Dashboard</h1>
        </div>
        <Link to="/admin/books" className="btn btn-primary">
          Manage Books
        </Link>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <Loader text="Loading dashboard…" />
      ) : (
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-num">{stats.totalTitles}</div>
            <div className="stat-label">Book titles</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.totalCopies}</div>
            <div className="stat-label">Total copies</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.availableCopies}</div>
            <div className="stat-label">Available now</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.borrowedCopies}</div>
            <div className="stat-label">Currently borrowed</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.overdue}</div>
            <div className="stat-label">Overdue returns</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
