# Pixora — Cloud-Based Image Management Platform

> **Upload. Organize. Access. Manage.**  
> A full-stack image management application powered by React, Go, PostgreSQL, and Amazon S3.

## Overview

**Pixora** is a cloud-based image management platform that allows users to securely upload, store, view, download, and manage their images.

The application provides a modern dashboard with user authentication, cloud image storage, image previews, and an interactive gallery.

Pixora uses **Go (Golang)** for its backend, **Aiven PostgreSQL** for storing user and image metadata, and **Amazon S3** for secure cloud image storage.

The existing React frontend is integrated with the new Go backend while maintaining its original Rose Luxury dashboard design.

## Features

### Authentication & Security

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected backend API routes.
- User-specific image access.

### Image Management

- Upload images to Amazon S3.
- View uploaded images in a gallery.
- Preview images.
- Download images.
- Delete images.
- Store and retrieve image metadata using PostgreSQL.
- Secure image access through presigned URLs.

### Dashboard & User Experience

- Modern Rose Luxury dashboard design.
- Interactive sidebar with collapse functionality.
- Light and dark theme.
- Favorites functionality.
- Notifications panel.
- Settings panel.
- Responsive interface.

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, TypeScript, Vite |
| Backend | Go (Golang), net/http |
| Authentication | JWT, bcrypt |
| Database | Aiven PostgreSQL |
| Database Driver | PostgreSQL, pgx |
| Cloud Storage | Amazon S3 |
| AWS Integration | AWS SDK for Go v2 |
| API Communication | REST APIs, Axios |
| Version Control | Git & GitHub |

## System Architecture

Pixora follows a client-server architecture.

1. The React frontend provides the user interface.
2. The Go backend handles authentication and API requests.
3. JWT middleware verifies authenticated users.
4. Aiven PostgreSQL stores user accounts and image metadata.
5. The backend generates secure presigned URLs for image uploads.
6. The browser uploads image files directly to Amazon S3.
7. The Go backend verifies uploaded objects and saves their metadata in PostgreSQL.
8. Images are retrieved through secure presigned URLs.

## Project Structure

```text
Pixora/
│
├── backend-go/
│   ├── cmd/
│   │   └── api/
│   │       └── main.go
│   │
│   ├── internal/
│   │   ├── config/
│   │   ├── database/
│   │   ├── handlers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── repository/
│   │   ├── routes/
│   │   ├── services/
│   │   └── storage/
│   │
│   ├── migrations/
│   ├── go.mod
│   └── go.sum
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── Dashboard.tsx
│   │   ├── App.tsx
│   │   └── App.css
│   └── package.json
│
├── backend/
│   └── Legacy Node.js implementation
│
├── .gitignore
└── README.md
```

## Installation & Setup

### Prerequisites

Make sure you have installed:

- Go
- Node.js
- npm
- Git
- An AWS account with an S3 bucket
- An Aiven PostgreSQL database

### 1. Clone the Repository

```bash
git clone https://github.com/Aleena-Fatima168/Pixora.git
cd Pixora
```

### 2. Go Backend Setup

```bash
cd backend-go
```

Download dependencies:

```bash
go mod download
```

Create a `.env` file inside the `backend-go` directory:

```env
PORT=5000

DATABASE_URL=your-aiven-postgresql-connection-string

JWT_SECRET=your-secure-jwt-secret

AWS_REGION=ap-southeast-2
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
S3_BUCKET_NAME=your-s3-bucket-name
```

Replace the example values with your own credentials.

**Important:** Never commit your `.env` file or expose database passwords and AWS credentials.

Start the Go backend:

```bash
go run ./cmd/api
```

Backend server:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend application:

`http://localhost:5173`

### 4. Testing & Production Build

Run Go backend tests:

```bash
cd backend-go
go test ./...
```

Build the frontend:

```bash
cd frontend
npm run build
```

## API Overview

Pixora provides REST APIs for authentication, protected user access, image storage, and image management.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/profile/me` | Get authenticated user profile |
| POST | `/api/storage/upload-url` | Generate an image upload URL |
| POST | `/api/images` | Save image metadata |
| GET | `/api/images` | Retrieve user images |
| GET | `/api/images/:id` | Retrieve a specific image |
| DELETE | `/api/images/:id` | Delete an image |

Protected endpoints require a valid JWT access token.

## Cloud Integration

### Amazon S3

- Stores uploaded image files.
- Supports direct browser uploads using presigned URLs.
- Provides secure, time-limited image access.
- Supports image deletion.

**AWS Region:** Asia Pacific (Sydney) — `ap-southeast-2`

### Aiven PostgreSQL

- Stores user account information.
- Stores image metadata.
- Supports retrieving and managing image records.
- Provides managed PostgreSQL database hosting.

## Security Considerations

- Passwords are hashed before storage.
- JWT authentication protects private resources.
- User-specific authorization is applied to image operations.
- AWS credentials and database secrets remain outside version control.
- Presigned URLs provide time-limited access to S3 operations.
- Uploaded image types and file sizes are validated by the backend.

## Future Improvements

Potential enhancements include:

- Cloud-synchronized favorites.
- Persistent notification history.
- Advanced image search and filtering.
- User profile customization.
- Deployment to a cloud hosting platform.
- Additional automated integration tests.

## Author

**Aleena Fatima**

GitHub: [Aleena-Fatima168](https://github.com/Aleena-Fatima168)

Project: [Pixora Repository](https://github.com/Aleena-Fatima168/Pixora)

---

<p align="center">
  <b>Pixora — Your Images, Your Cloud, Your Control.</b>
</p>