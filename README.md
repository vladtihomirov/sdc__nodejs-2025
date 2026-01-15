# Assignment 4 - Working with Databases

### 1. Start Database

```bash
docker-compose up -d
```

This will start a PostgreSQL database container with:
- **User**: postgres
- **Password**: postgres
- **Database**: students_db
- **Port**: 5432

### 2. Set Environment Variables

Create a `.env` file (or use the existing one):

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/students_db?schema=public"
PORT=3000
NODE_ENV=development
BACKUP_INTERVAL=5000
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Migrations

```bash
npm run prisma:generate
npm run prisma:migrate
```

### 5. Seed Database

```bash
npm run prisma:seed
```

### 6. Start Application

```bash
npm run dev

# or

npm run build
npm start
```

## Docker Commands

```bash
# Start database
docker-compose up -d

# Access DB
docker-compose exec postgres psql -U postgres -d students_db
```

## Database Connection

```bash
# Start database
docker-compose up -d

# Access DB
docker-compose exec postgres psql -U postgres -d students_db
```

Or the database is accessible at:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/students_db?schema=public"
```

## Testing

I will attach postman collection to assignment
