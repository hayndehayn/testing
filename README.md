## Requirements

- Node.js 18+
- npm

## Backend setup

1. cd backend
2. npm install
3. cp .env.example .env
4. npx prisma generate
5. npx prisma db push
6. Optional: npm run db:seed
7. npm run dev

The API runs on port 3001

## Frontend setup

1. cd frontend
2. npm install
3. cp .env.local.example .env.local
4. npm run dev

The UI runs on port 3000

## Create a sample quiz

- Use the Create quiz page in the UI, or
- Run npm run db:seed in the backend

## API endpoints

- POST /quizzes
- GET /quizzes
- GET /quizzes/:id
- DELETE /quizzes/:id
