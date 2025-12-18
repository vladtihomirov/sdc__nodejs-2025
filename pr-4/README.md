# Assignment 4 - Working with Databases

## Quick Start with Docker

### 1. Start PostgreSQL Database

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

### 5. (Optional) Seed Database

```bash
npm run prisma:seed
```

### 6. Start Application

```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

## Docker Commands

```bash
# Start database
docker-compose up -d

# Stop database
docker-compose down

# Stop and remove all data
docker-compose down -v

# View logs
docker-compose logs -f postgres

# Access PostgreSQL shell
docker-compose exec postgres psql -U postgres -d students_db
```

## Database Connection

The database is accessible at:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/students_db?schema=public"
```

Connection details:
- **Host**: localhost
- **Port**: 5432
- **User**: postgres
- **Password**: postgres
- **Database**: students_db

## API Endpoints

### Student Management
- `GET /api/students` - Get all students
- `POST /api/students` - Add a new student
- `GET /api/students/:id` - Get student by ID
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Remove student
- `GET /api/students/group/:groupId` - Get students by group
- `GET /api/students/average-age` - Get average age

### Backup Service
- `POST /api/backup/start` - Start backup service
- `POST /api/backup/stop` - Stop backup service
- `GET /api/backup/status` - Get backup status

## Testing

```bash
# Add a student
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{"id":1,"name":"John Doe","age":20,"group":"CS-101"}'

# Get all students
curl http://localhost:3000/api/students
```

## Troubleshooting

### Port 5432 already in use

If you have PostgreSQL installed locally:
1. Stop local PostgreSQL service
2. Or change port in `docker-compose.yml`:
   ```yaml
   ports:
     - "5433:5432"
   ```
   And update DATABASE_URL:
   ```
   DATABASE_URL="postgresql://postgres:postgres@localhost:5433/students_db?schema=public"
   ```

### Database connection refused

Check if Docker container is running:
```bash
docker ps
```

If not running, start it:
```bash
docker-compose up -d
```

## Tech Stack

- **Node.js** with **TypeScript**
- **Express.js** - Web framework
- **Prisma** - ORM for PostgreSQL
- **PostgreSQL** - Database (Docker)
- **Express-Validator** - Request validation
- **Morgan** - HTTP request logger
