import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import BookCard from '../components/BookCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const BrowseBooks = () => {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [borrowingId, setBorrowingId] = useState(null);

  const fetchBooks = useCallback(async (searchTerm = '') => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/books', {
        params: searchTerm ? { search: searchTerm } : {},
      });
      setBooks(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load books.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBooks(search);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleBorrow = async (bookId) => {
    setBorrowingId(bookId);
    setError('');
    setSuccess('');
    try {
      await api.post(`/borrow/${bookId}`);
      setSuccess('Book borrowed successfully! Check "My Books" to view it.');
      fetchBooks(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not borrow this book.');
    } finally {
      setBorrowingId(null);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Catalog</div>
          <h1>Browse Books</h1>
        </div>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search by title or author…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <div className="error-banner">{error}</div>}
      {success && <div className="success-banner">{success}</div>}

      {loading ? (
        <Loader text="Fetching books…" />
      ) : books.length === 0 ? (
        <EmptyState
          title="No books found"
          subtitle={search ? 'Try a different search term.' : 'The catalog is empty right now.'}
        />
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard
              key={book._id}
              book={book}
              onBorrow={handleBorrow}
              borrowing={borrowingId === book._id}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BrowseBooks;
