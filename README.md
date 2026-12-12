# Pixora — Cloud-Based Image Management Platform

> **Upload. Organize. Access. Manage.**  
> A full-stack image management application powered by React, Node.js, TypeScript, and AWS Cloud Services.

## Overview

**Pixora** is a cloud-based image management platform that allows users to securely upload, store, view, download, and manage their images.

The application provides a modern dashboard with user authentication, cloud image storage, image previews, and an interactive gallery. It uses **AWS S3** for image storage and **Amazon DynamoDB** for managing image metadata.

Pixora is designed to provide a smooth and user-friendly experience while demonstrating practical implementation of full-stack development and cloud integration.

## Features

### Authentication & Security

- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Protected backend API routes.

### Image Management

- Upload images to AWS S3.
- View uploaded images in a gallery.
- Preview images.
- Download images.
- Delete images.
- Retrieve image metadata.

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
| Backend | Node.js, Express.js, TypeScript |
| Authentication | JWT, bcryptjs |
| Cloud Storage | AWS S3 |
| Database | Amazon DynamoDB |
| AWS Integration | AWS SDK for JavaScript v3 |
| API Communication | REST APIs, Axios |
| Validation | Zod |
| Version Control | Git & GitHub |

## System Architecture

Pixora follows a client-server architecture.

1. The React frontend provides the user interface.
2. The Express backend handles authentication and API requests.
3. JWT verifies authenticated users.
4. The backend generates secure presigned URLs for image uploads.
5. Images are stored in Amazon S3.
6. Image metadata is managed through Amazon DynamoDB.

## Project Structure

```text
Pixora/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── services/
│   │   ├── Dashboard.tsx
│   │   ├── App.css
│   │   └── ...
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- An AWS account
- An AWS S3 bucket
- Appropriate DynamoDB tables and AWS permissions

### 1. Clone the Repository

```bash
git clone https://github.com/Aleena-Fatima168/Pixora.git
cd Pixora
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and configure your environment variables:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

AWS_REGION=ap-southeast-2
S3_BUCKET_NAME=your-s3-bucket-name

USERS_TABLE=your-users-table
IMAGES_TABLE=your-images-table

JWT_SECRET=your-secure-jwt-secret
```

Configure your AWS credentials securely using your local AWS environment or the AWS SDK credential provider.

Start the backend:

```bash
npm run dev
```

Backend server:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend application:

`http://localhost:5173`

### 4. Production Build

To create a production build of the frontend:

```bash
npm run build
```

For backend TypeScript validation and build:

```bash
npm run typecheck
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
| POST | `/api/images` | Create image metadata |
| GET | `/api/images` | Retrieve user images |
| GET | `/api/images/:id` | Retrieve a specific image |
| DELETE | `/api/images/:id` | Delete an image |

Protected endpoints require a valid JWT access token.

## AWS Cloud Integration

Pixora integrates with Amazon Web Services.

**Amazon S3**

- Stores uploaded image files.
- Supports secure uploads through presigned URLs.

**Amazon DynamoDB**

- Stores user and image metadata.
- Supports retrieving and managing image records.

**AWS Region:** Asia Pacific (Sydney) — `ap-southeast-2`

## Security Considerations

- Passwords are hashed before storage.
- JWT authentication protects private resources.
- AWS credentials and secret configuration must remain outside version control.
- Presigned URLs provide controlled access to S3 operations.
- User-specific authorization is applied to protected image operations.

## Future Improvements

Potential enhancements include:

- Trash and image restoration.
- Cloud-synchronized favorites.
- Persistent notification history.
- Image search and filtering.
- User profile customization.
- Deployment to a cloud hosting platform.

## Author

**Aleena Fatima**

GitHub: [Aleena-Fatima168](https://github.com/Aleena-Fatima168)

Project: [Pixora Repository](https://github.com/Aleena-Fatima168/Pixora)

---

<p align="center">
  <b>Pixora — Your Images, Your Cloud, Your Control.</b>
</p>