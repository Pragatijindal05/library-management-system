import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const isOverdue = (dueDate, status) => {
  return status === 'borrowed' && new Date(dueDate) < new Date();
};

const MyBooks = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [returningId, setReturningId] = useState(null);

  const fetchMyBooks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/borrow/my-books');
      setRecords(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your books.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyBooks();
  }, [fetchMyBooks]);

  const handleReturn = async (borrowId) => {
    setReturningId(borrowId);
    setError('');
    setSuccess('');
    try {
      await api.put(`/borrow/return/${borrowId}`);
      setSuccess('Book returned. Thanks for bringing it back!');
      fetchMyBooks();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not return this book.');
    } finally {
      setReturningId(null);
    }
  };

  const currentlyBorrowed = records.filter((r) => r.status === 'borrowed');
  const history = records.filter((r) => r.status === 'returned');

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Your shelf</div>
          <h1>My Borrowed Books</h1>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {success && <div className="success-banner">{success}</div>}

      {loading ? (
        <Loader text="Loading your books…" />
      ) : records.length === 0 ? (
        <EmptyState
          title="You haven't borrowed any books yet"
          subtitle="Head to Browse Books to find something to read."
        />
      ) : (
        <>
          <h3 style={{ marginBottom: 14, fontSize: 18 }}>Currently borrowed ({currentlyBorrowed.length})</h3>
          {currentlyBorrowed.length === 0 ? (
            <p style={{ color: '#8a7f6b', marginBottom: 30 }}>No active borrows right now.</p>
          ) : (
            <div className="table-wrap" style={{ marginBottom: 36 }}>
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Borrowed on</th>
                    <th>Due date</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {currentlyBorrowed.map((record) => (
                    <tr key={record._id}>
                      <td>{record.book?.title || 'Unknown book'}</td>
                      <td>{record.book?.author || '—'}</td>
                      <td>{formatDate(record.borrowDate)}</td>
                      <td>{formatDate(record.dueDate)}</td>
                      <td>
                        {isOverdue(record.dueDate, record.status) ? (
                          <span className="badge badge-overdue">Overdue</span>
                        ) : (
                          <span className="badge badge-available">On time</span>
                        )}
                      </td>
                      <td>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleReturn(record._id)}
                          disabled={returningId === record._id}
                        >
                          {returningId === record._id ? 'Returning…' : 'Return book'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h3 style={{ marginBottom: 14, fontSize: 18 }}>Past returns ({history.length})</h3>
          {history.length === 0 ? (
            <p style={{ color: '#8a7f6b' }}>No returned books yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Borrowed on</th>
                    <th>Returned on</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((record) => (
                    <tr key={record._id}>
                      <td>{record.book?.title || 'Unknown book'}</td>
                      <td>{record.book?.author || '—'}</td>
                      <td>{formatDate(record.borrowDate)}</td>
                      <td>{formatDate(record.returnDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyBooks;
