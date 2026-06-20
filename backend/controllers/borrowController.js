const Borrow = require('../models/Borrow');
const Book = require('../models/Book');

const BORROW_PERIOD_DAYS = 14;

// @desc    Borrow a book
// @route   POST /api/borrow/:bookId
// @access  Private/User
const borrowBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.availableCopies < 1) {
      return res.status(400).json({ message: 'No copies available for this book right now' });
    }

    // Check if user already has this book borrowed (not yet returned)
    const alreadyBorrowed = await Borrow.findOne({
      user: req.user._id,
      book: book._id,
      status: 'borrowed',
    });

    if (alreadyBorrowed) {
      return res.status(400).json({ message: 'You have already borrowed this book' });
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + BORROW_PERIOD_DAYS);

    const borrowRecord = await Borrow.create({
      user: req.user._id,
      book: book._id,
      dueDate,
    });

    book.availableCopies -= 1;
    await book.save();

    const populatedRecord = await Borrow.findById(borrowRecord._id).populate('book');

    res.status(201).json(populatedRecord);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Return a borrowed book
// @route   PUT /api/borrow/return/:borrowId
// @access  Private/User
const returnBook = async (req, res) => {
  try {
    const borrowRecord = await Borrow.findById(req.params.borrowId);

    if (!borrowRecord) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    // Ensure the user returning the book is the one who borrowed it
    if (borrowRecord.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to return this book' });
    }

    if (borrowRecord.status === 'returned') {
      return res.status(400).json({ message: 'This book has already been returned' });
    }

    borrowRecord.status = 'returned';
    borrowRecord.returnDate = new Date();
    await borrowRecord.save();

    const book = await Book.findById(borrowRecord.book);
    if (book) {
      book.availableCopies = Math.min(book.availableCopies + 1, book.totalCopies);
      await book.save();
    }

    res.json({ message: 'Book returned successfully', borrowRecord });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in user's borrowed books
// @route   GET /api/borrow/my-books
// @access  Private/User
const getMyBorrowedBooks = async (req, res) => {
  try {
    const records = await Borrow.find({ user: req.user._id })
      .populate('book')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all borrow records (admin view)
// @route   GET /api/borrow/all
// @access  Private/Admin
const getAllBorrowRecords = async (req, res) => {
  try {
    const records = await Borrow.find()
      .populate('book')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { borrowBook, returnBook, getMyBorrowedBooks, getAllBorrowRecords };
