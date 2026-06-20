const Book = require('../models/Book');

// @desc    Get all books (with optional search by title/author)
// @route   GET /api/books?search=keyword
// @access  Public
const getBooks = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { author: { $regex: search, $options: 'i' } },
        ],
      };
    }

    const books = await Book.find(query).sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single book by ID
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new book
// @route   POST /api/books
// @access  Private/Admin
const addBook = async (req, res) => {
  try {
    const { title, author, genre, isbn, description, totalCopies, coverImage } = req.body;

    if (!title || !author) {
      return res.status(400).json({ message: 'Title and author are required' });
    }

    const copies = totalCopies !== undefined ? Number(totalCopies) : 1;

    const book = await Book.create({
      title,
      author,
      genre,
      isbn,
      description,
      totalCopies: copies,
      availableCopies: copies,
      coverImage,
    });

    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update book details
// @route   PUT /api/books/:id
// @access  Private/Admin
const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const { title, author, genre, isbn, description, totalCopies, availableCopies, coverImage } = req.body;

    book.title = title ?? book.title;
    book.author = author ?? book.author;
    book.genre = genre ?? book.genre;
    book.isbn = isbn ?? book.isbn;
    book.description = description ?? book.description;
    book.coverImage = coverImage ?? book.coverImage;

    // If totalCopies changes, adjust availableCopies proportionally
    if (totalCopies !== undefined) {
      const diff = Number(totalCopies) - book.totalCopies;
      book.totalCopies = Number(totalCopies);
      book.availableCopies = Math.max(0, book.availableCopies + diff);
    }

    // Allow direct manual override of availability (admin "manage availability")
    if (availableCopies !== undefined) {
      book.availableCopies = Math.min(Number(availableCopies), book.totalCopies);
    }

    const updatedBook = await book.save();
    res.json(updatedBook);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private/Admin
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    await book.deleteOne();
    res.json({ message: 'Book removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getBooks, getBookById, addBook, updateBook, deleteBook };
