import express, { Application } from 'express';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { createRouter, prisma } from './routes';
import { BackupService } from './backup/backup-service';
import { Logger } from './logger/logger';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;
const BACKUP_INTERVAL = parseInt(process.env.BACKUP_INTERVAL || '5000', 10);

const logger = Logger.getInstance();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

morgan.token('custom-date', () => new Date().toISOString());

app.use(morgan(':custom-date :method :url :status :response-time ms - :res[content-length]', {skip: () => false}));

const backupService = new BackupService(
  async () => {
    return await prisma.student.findMany();
  },
  BACKUP_INTERVAL,
  path.join(process.cwd(), 'backups')
);

backupService.on('backup-completed', ({ filename, timestamp }) => {
  logger.log(`Backup completed: ${filename} at ${timestamp}`);
});

backupService.on('backup-error', (error) => {
  logger.error('Backup error:', error);
});

app.use(createRouter(backupService));

app.use((_, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const server = app.listen(PORT, () => {
  logger.custom('HTTP Server', `Server is running on http://localhost:${PORT}`);
  logger.custom('HTTP Server', 'Available endpoints:');
  logger.custom('HTTP Server', '  GET    /api/students');
  logger.custom('HTTP Server', '  POST   /api/students');
  logger.custom('HTTP Server', '  GET    /api/students/:id');
  logger.custom('HTTP Server', '  PUT    /api/students/:id');
  logger.custom('HTTP Server', '  DELETE /api/students/:id');
  logger.custom('HTTP Server', '  GET    /api/students/group/:groupId');
  logger.custom('HTTP Server', '  GET    /api/students/average-age');
  logger.custom('HTTP Server', '  POST   /api/backup/start');
  logger.custom('HTTP Server', '  POST   /api/backup/stop');
  logger.custom('HTTP Server', '  GET    /api/backup/status');
  logger.custom('HTTP Server', '');
});

process.on('SIGINT', async () => {
  logger.warn('Shutting down server...');
  backupService.stop();

  server.close(async () => {
    await prisma.$disconnect();
    logger.warn('Server is closed');
    process.exit(0);
  });
});

process.on('SIGTERM', async () => {
  logger.warn('Shutting down server...');
  backupService.stop();

  server.close(async () => {
    await prisma.$disconnect();
    logger.warn('Server is closed');
    process.exit(0);
  });
});

export { app, prisma };

