# VoteSphere Backend Setup

## Install Dependencies
npm install

## Create .env File
Copy `.env.example` and rename it to `.env`

## Run MongoDB
Make sure MongoDB Compass or MongoDB service is running.

## Start Backend
npm run dev

Backend URL:
http://localhost:5000

## API Routes

### Register
POST /api/auth/register

Body:
{
  "name": "Akshara",
  "email": "test@gmail.com",
  "password": "123456"
}

### Login
POST /api/auth/login

Body:
{
  "email": "test@gmail.com",
  "password": "123456"
}

## Frontend Changes Required

Replace the current mock login/register inside:
src/context/AuthContext.jsx

with API calls using fetch or axios.

API Base URL:
http://localhost:5000/api/auth