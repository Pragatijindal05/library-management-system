# Library Management System

A full-stack library management system built with React.js, Node.js, Express.js, and MongoDB.

## Features

**Admin**
- Login
- Add new books
- Edit book details
- Delete books
- View all books
- Manage book availability (mark available/unavailable)
- Dashboard with stats (titles, copies, borrowed, overdue)

**User**
- Register and login
- View all books
- Search books by title or author
- Borrow a book
- Return a borrowed book
- View my borrowed books (current + history)

## Tech Stack
- **Frontend:** React.js, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT + bcrypt password hashing

## Project Structure
```
library-management-system/
├── backend/
│   ├── config/db.js
│   ├── models/         (User, Book, Borrow)
│   ├── controllers/    (auth, book, borrow logic)
│   ├── routes/
│   ├── middleware/     (JWT auth + admin check)
│   ├── server.js
│   ├── seedAdmin.js    (creates a default admin account)
│   └── .env
└── frontend/
    └── src/
        ├── components/ (Navbar, BookCard, BookFormModal, etc.)
        ├── pages/       (Login, Register, BrowseBooks, MyBooks, AdminDashboard, ManageBooks)
        ├── context/     (AuthContext)
        └── services/    (api.js — axios instance)
```

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Backend Setup
```bash
cd backend
npm install
```

Edit `.env` if needed (defaults work for a local MongoDB install):
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/library_management
JWT_SECRET=library_super_secret_jwt_key_2024
JWT_EXPIRE=7d
```

Create a default admin account (run once):
```bash
node seedAdmin.js
```
This creates:
- **Email:** admin@library.com
- **Password:** admin123

Start the backend server:
```bash
npm run dev
```
The API runs on `http://localhost:5000`.

### 2. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
npm start
```
The app runs on `http://localhost:3000`.

### 3. Usage
- Visit `http://localhost:3000`
- Log in as **admin** using the seeded credentials above to manage books
- Or register a new account as a regular **user** to browse, search, borrow, and return books

## API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/auth/register | Public | Register new user |
| POST | /api/auth/login | Public | Login |
| GET | /api/auth/profile | Private | Get current user |

### Books
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/books?search=term | Public | List/search books |
| GET | /api/books/:id | Public | Get single book |
| POST | /api/books | Admin | Add book |
| PUT | /api/books/:id | Admin | Edit book / availability |
| DELETE | /api/books/:id | Admin | Delete book |

### Borrow
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/borrow/:bookId | User | Borrow a book |
| PUT | /api/borrow/return/:borrowId | User | Return a book |
| GET | /api/borrow/my-books | User | My borrow history |
| GET | /api/borrow/all | Admin | All borrow records |

## Notes
- Borrow period is fixed at 14 days from borrow date (`BORROW_PERIOD_DAYS` in `borrowController.js`).
- Book availability auto-adjusts when borrowed/returned; admin can also manually toggle it.
- New registrations always get the `user` role — admin accounts are created via the seed script (or directly in MongoDB) for security.
