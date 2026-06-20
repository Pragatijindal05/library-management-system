const express = require('express');
const router = express.Router();
const {
  borrowBook,
  returnBook,
  getMyBorrowedBooks,
  getAllBorrowRecords,
} = require('../controllers/borrowController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/:bookId', protect, borrowBook);
router.put('/return/:borrowId', protect, returnBook);
router.get('/my-books', protect, getMyBorrowedBooks);
router.get('/all', protect, adminOnly, getAllBorrowRecords);

module.exports = router;
