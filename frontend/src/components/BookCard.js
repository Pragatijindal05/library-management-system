import React from 'react';

const BookCard = ({ book, onBorrow, borrowing }) => {
  const isAvailable = book.availableCopies > 0;

  return (
    <div className="book-card">
      <div className="book-spine" />
      <span className="book-genre">{book.genre || 'General'}</span>
      <h3 className="book-title">{book.title}</h3>
      <p className="book-author">by {book.author}</p>
      {book.description && <p className="book-desc">{book.description}</p>}

      <div className="book-meta-row">
        <span>
          {book.availableCopies}/{book.totalCopies} copies
        </span>
        <span className={`badge ${isAvailable ? 'badge-available' : 'badge-unavailable'}`}>
          {isAvailable ? 'Available' : 'Checked out'}
        </span>
      </div>

      {onBorrow && (
        <div className="book-card-actions">
          <button
            className="btn btn-primary btn-sm"
            disabled={!isAvailable || borrowing}
            onClick={() => onBorrow(book._id)}
            style={{ width: '100%' }}
          >
            {borrowing ? 'Borrowing…' : isAvailable ? 'Borrow this book' : 'Unavailable'}
          </button>
        </div>
      )}
    </div>
  );
};

export default BookCard;
