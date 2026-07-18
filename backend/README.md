# CareerSyncAI Backend API

Production-ready backend API for CareerSyncAI platform.

## Technology Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (JSON Web Tokens)
- bcrypt (password hashing)
- dotenv (environment variables)
- CORS

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/careersyncai
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3001
```

3. Start MongoDB server

4. Run the server:
```bash
npm start
# or
npm run dev
```

## API Endpoints

### Authentication Routes (`/api/auth`)

#### POST `/api/auth/register`
Register a new user (student or admin).

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

#### POST `/api/auth/login`
Login user.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

#### GET `/api/auth/profile`
Get user profile (Protected).

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "school": "Stanford University",
    "grade": "Senior",
    "profileCompletion": 75,
    "assessmentProgress": 85,
    "assessmentStatus": "completed",
    "assessmentScore": 85
  }
}
```

#### PUT `/api/auth/profile`
Update user profile (Protected).

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Request Body:**
```json
{
  "name": "John Doe",
  "school": "Stanford University",
  "grade": "Senior",
  "academicProfile": {
    "gpa": 3.8,
    "subjects": [
      { "name": "Mathematics", "score": 95 },
      { "name": "Computer Science", "score": 90 }
    ]
  }
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "school": "Stanford University",
    "grade": "Senior",
    "profileCompletion": 100,
    "academicProfile": {
      "gpa": 3.8,
      "subjects": [...]
    }
  }
}
```

#### GET `/api/auth/students`
Get all students (Admin only).

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "students": [...]
}
```

## Project Structure

```
backend/
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   └── authController.js    # Authentication logic
├── middleware/
│   ├── auth.js             # JWT authentication middleware
│   └── errorHandler.js     # Error handling middleware
├── models/
│   └── User.js             # User model (Student & Admin)
├── routes/
│   └── authRoutes.js       # Authentication routes
├── utils/
│   └── hash.js             # Password hashing utilities
├── .env                    # Environment variables
├── .gitignore              # Git ignore file
├── package.json            # Dependencies
├── server.js               # Main server file
└── README.md               # Documentation
```

## User Model

The User model supports both students and admins with the following fields:

- **Common fields:**
  - name, email, password, role
  - profileCompletion, isActive, lastLogin
  - createdAt, updatedAt

- **Student specific fields:**
  - school, grade
  - academicProfile (gpa, subjects)
  - assessmentProgress, assessmentStatus, assessmentScore
  - careerPredictions
  - learningRoadmap

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected routes with middleware
- Admin-only routes
- CORS enabled
- Environment variable configuration

## Error Handling

The API includes comprehensive error handling for:
- Mongoose validation errors
- Duplicate key errors
- JWT authentication errors
- Cast errors
- Generic server errors

## Notes

- No AI or Transformer implementation (as requested)
- No career prediction logic (as requested)
- Clean, production-ready architecture
- Ready for future feature additions
