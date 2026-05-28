# SnapVault

Secure temporary file sharing platform built with React, Express, MongoDB, and Cloudinary.

## Overview
SnapVault is a full-stack application for uploading, managing, and sharing files through temporary links. It includes JWT authentication, refresh-token cookies, Cloudinary file storage, password-protected shares, expiration controls, and a dashboard for managing uploaded files.

## Features
- User authentication (JWT, refresh tokens, HTTP-only cookies)
- File upload with Multer and Cloudinary
- Temporary, expiring share links
- Password-protected file sharing
- Download limits
- File management dashboard
- Automatic cleanup job for expired files

## Tech Stack
- **Frontend:** React, Tailwind CSS, Axios, React Router DOM
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Storage:** Cloudinary

## Project Structure
```text
backend/
  src/
    config/
    constants/
    controllers/
    jobs/
    middlewares/
    models/
    routes/
    services/
    utils/
    validations/
  server.js
  package.json

frontend/
  src/
    components/
    context/
    pages/
    App.js
    index.js
  package.json
```

## Getting Started

### Prerequisites
- Node.js and npm
- MongoDB database
- Cloudinary account

### Backend Setup
```sh
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/snapvault
JWT_SECRET=replace-with-a-secure-secret
FRONTEND_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Start the backend:
```sh
npm run dev
```

### Frontend Setup
Open a second terminal:
```sh
cd frontend
npm install
```

Create `frontend/.env`:
```env
REACT_APP_BACKEND_URL=http://localhost:5000
```

Start the frontend:
```sh
npm start
```

The frontend runs on `http://localhost:3000` and the backend runs on `http://localhost:5000`.

## Available Scripts

Backend:
- `npm start` - run the Express server
- `npm run dev` - run the server with Nodemon

Frontend:
- `npm start` - run the React development server
- `npm run build` - create a production build
- `npm test` - run tests

## Deployment
Recommended deployment setup:
- **Frontend:** Vercel or Netlify
- **Backend:** Render, Railway, or any Node.js host
- **Database:** MongoDB Atlas
- **Storage:** Cloudinary

Set the same environment variables in your hosting provider before deploying.

## License
This project is open source and available under the MIT License.
