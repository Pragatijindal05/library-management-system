import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import BookFormModal from '../components/BookFormModal';

const ManageBooks = () => {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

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

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBooks(search);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openAddModal = () => {
    setEditingBook(null);
    setModalOpen(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingBook(null);
  };

  const handleSave = async (formData) => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      if (editingBook) {
        await api.put(`/books/${editingBook._id}`, formData);
        setSuccess(`"${formData.title}" updated successfully.`);
      } else {
        await api.post('/books', formData);
        setSuccess(`"${formData.title}" added to the catalog.`);
      }
      closeModal();
      fetchBooks(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save book.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (book) => {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) return;

    setDeletingId(book._id);
    setError('');
    setSuccess('');
    try {
      await api.delete(`/books/${book._id}`);
      setSuccess(`"${book.title}" was removed from the catalog.`);
      fetchBooks(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete book.');
    } finally {
      setDeletingId(null);
    }
  };

  const toggleAvailability = async (book) => {
    setError('');
    setSuccess('');
    try {
      const newAvailable = book.availableCopies > 0 ? 0 : book.totalCopies;
      await api.put(`/books/${book._id}`, { availableCopies: newAvailable });
      fetchBooks(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update availability.');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Admin</div>
          <h1>Manage Books</h1>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          + Add New Book
        </button>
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
        <Loader text="Loading catalog…" />
      ) : books.length === 0 ? (
        <EmptyState title="No books in the catalog" subtitle="Click 'Add New Book' to get started." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Genre</th>
                <th>Copies</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book._id}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.genre || '—'}</td>
                  <td>{book.availableCopies}/{book.totalCopies}</td>
                  <td>
                    <span
                      className={`badge ${book.availableCopies > 0 ? 'badge-available' : 'badge-unavailable'}`}
                    >
                      {book.availableCopies > 0 ? 'Available' : 'Unavailable'}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(book)}>
                        Edit
                      </button>
                      <button className="btn btn-moss btn-sm" onClick={() => toggleAvailability(book)}>
                        {book.availableCopies > 0 ? 'Mark unavailable' : 'Mark available'}
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(book)}
                        disabled={deletingId === book._id}
                      >
                        {deletingId === book._id ? 'Deleting…' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <BookFormModal book={editingBook} onClose={closeModal} onSave={handleSave} saving={saving} />
      )}
    </div>
  );
};

export default ManageBooks;
