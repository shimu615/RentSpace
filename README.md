# RentSpace — House Rental Platform

A full-stack house rental application built with React + Vite, Node.js + Express, and SQLite (via sql.js). It includes registration/login, rental listing creation, search/filtering, listing details, and owner-only edit/delete.

## Requirements
- Node.js 20+ (Node.js 22 recommended)
- npm

## Run on Windows (PowerShell)

1. Extract `RentSpace_Full_Project.zip`.
2. Open PowerShell in the extracted `RentSpace_Full_Project` folder.
3. Install dependencies:

```powershell
npm install
npm run install:all
```

4. Start both frontend and backend:

```powershell
npm run dev
```

5. Open the frontend: http://localhost:5173

Backend API: http://localhost:5000/api

The database file is created automatically at `backend/data/rentspace.sqlite`. Sample listings are inserted on first run.

## Demo workflow
1. Register a new account.
2. Sign in.
3. Browse and search sample properties.
4. Use **Add Property** to publish a rental listing.
5. Open a listing to see details. Owners can edit or delete their own listings.

## Environment configuration
The backend has safe development defaults. For anything beyond local development, create `backend/.env` based on `backend/.env.example` and set a strong `JWT_SECRET`.

## GitHub: push to your account

Your profile: https://github.com/shimu615

Create a new **empty** repository on GitHub named `RentSpace` (do not add README, .gitignore, or license because this project already has them). Then run these commands from the project root:

```powershell
git init
git add .
git commit -m "Initial commit: RentSpace house rental platform"
git branch -M main
git remote add origin https://github.com/shimu615/RentSpace.git
git push -u origin main
```

If Git says `remote origin already exists`, run:
```powershell
git remote set-url origin https://github.com/shimu615/RentSpace.git
git push -u origin main
```

If Git asks you to authenticate, complete the browser sign-in prompt or use a GitHub Personal Access Token when prompted for a password. Never put your token in source code.

## Project structure

```text
RentSpace_Full_Project/
  backend/
    data/                 # SQLite database is created here
    src/
      middleware/
      routes/
      db.js
      server.js
    .env.example
    package.json
  frontend/
    src/
      components/
      pages/
      api.js
      App.jsx
      main.jsx
      styles.css
    index.html
    package.json
  package.json
  .gitignore
  README.md
```

## Notes
- This is a learning/demo project, not a production-ready property marketplace.
- Payments, identity verification, image uploads, email verification, and moderation are not implemented.
- Use lawful, accurate property information and obtain permission before publishing photos.
