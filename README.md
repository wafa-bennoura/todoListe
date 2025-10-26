# Todo List Application

A full-stack todo list application with user authentication, built with React, Node.js, Express, and SQLite.

## Features

- 🔐 User authentication (register/login)
- 📝 Create, read, update, and delete todos
- 🔒 JWT-based security (15-minute token expiration)
- 💾 SQLite database for data persistence
- 🎨 Modern, responsive UI
- 🔄 Real-time updates

## Tech Stack

**Frontend:**
- React 19
- Vite
- React Router DOM
- Axios

**Backend:**
- Node.js
- Express
- SQLite3
- JWT (jsonwebtoken)
- bcrypt

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd todoListe
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Set up environment variables**
   ```bash
   # Copy the example environment file to backend directory
   cp env.example backend/.env
   
   # Edit backend/.env and update the JWT secret
   # JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
   ```

5. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```
   The backend will run on http://localhost:4000

6. **Start the frontend development server**
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will run on http://localhost:5173

## Usage

1. Open http://localhost:5173 in your browser
2. Register a new account or login
3. Start adding and managing your todos!

## Security Notes

- JWT tokens expire after 15 minutes for security
- Passwords are hashed using bcrypt
- Database file is excluded from version control
- Environment variables are used for sensitive configuration

## Project Structure

```
todoListe/
├── backend/
│   ├── data/           # SQLite database (excluded from git)
│   ├── middleware/     # Authentication middleware
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   └── index.js        # Server entry point
├── frontend/
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── contexts/   # React contexts
│   │   └── services/   # API services
│   └── index.html
├── .gitignore
├── env.example
└── README.md
```

## Backend API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Tasks (Protected - requires JWT token)
- `GET /api/tasks` - Get all tasks for logged user
- `GET /api/tasks/:id` - Get specific task by ID
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task (title and/or completed status)
- `DELETE /api/tasks/:id` - Delete a task

## Testing

Backend tests with Jest:
```bash
cd backend
npm test                    # Run tests
npm test -- --coverage     # Run with coverage report
```

Test coverage includes:
- ✅ Valid/invalid login scenarios
- ✅ Complete CRUD operations
- ✅ User permissions and data isolation
- ✅ Authentication middleware
- ✅ Edge cases and error handling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

