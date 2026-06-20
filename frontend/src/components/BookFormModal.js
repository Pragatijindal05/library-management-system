import React, { useState, useEffect } from 'react';

const emptyForm = {
  title: '',
  author: '',
  genre: '',
  isbn: '',
  description: '',
  totalCopies: 1,
  availableCopies: 1,
};

const BookFormModal = ({ book, onClose, onSave, saving }) => {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  useEffect(() => {
    if (book) {
      setForm({
        title: book.title || '',
        author: book.author || '',
        genre: book.genre || '',
        isbn: book.isbn || '',
        description: book.description || '',
        totalCopies: book.totalCopies ?? 1,
        availableCopies: book.availableCopies ?? 1,
      });
    } else {
      setForm(emptyForm);
    }
  }, [book]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.author.trim()) {
      setError('Title and author are required.');
      return;
    }

    const totalCopies = Number(form.totalCopies);
    const availableCopies = Number(form.availableCopies);

    if (totalCopies < 0 || availableCopies < 0) {
      setError('Copy counts cannot be negative.');
      return;
    }

    if (availableCopies > totalCopies) {
      setError('Available copies cannot exceed total copies.');
      return;
    }

    onSave({
      ...form,
      totalCopies,
      availableCopies,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>{book ? 'Edit Book' : 'Add New Book'}</h2>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. The Great Gatsby" />
          </div>

          <div className="form-group">
            <label>Author</label>
            <input name="author" value={form.author} onChange={handleChange} placeholder="e.g. F. Scott Fitzgerald" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Genre</label>
              <input name="genre" value={form.genre} onChange={handleChange} placeholder="e.g. Fiction" />
            </div>
            <div className="form-group">
              <label>ISBN</label>
              <input name="isbn" value={form.isbn} onChange={handleChange} placeholder="Optional" />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="A short summary of the book"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Total copies</label>
              <input
                type="number"
                min="0"
                name="totalCopies"
                value={form.totalCopies}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Available copies</label>
              <input
                type="number"
                min="0"
                name="availableCopies"
                value={form.availableCopies}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : book ? 'Save changes' : 'Add book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookFormModal;
