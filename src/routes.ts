import { Router, Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { studentValidators } from './student/student.validators';
import { Logger } from './logger/logger';
import { BackupService } from './backup/backup-service';
import { StudentRepository } from './student/student.repository';
import { StudentService } from './student/student.service';

const prisma = new PrismaClient();
const logger = Logger.getInstance();

export function createRouter(backupService: BackupService): Router {
  const router = Router();

  const studentRepository = new StudentRepository(prisma);
  const studentService = new StudentService(studentRepository);

  const handleValidationErrors = (req: Request, res: Response): boolean => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ error: 'Validation failed', details: errors.array() });
      return true;
    }
    return false;
  };

  router.get('/api/students/average-age', async (_req: Request, res: Response): Promise<void> => {
    try {
      const averageAge = await studentService.calculateAverageAge();
      res.status(200).json({ averageAge });
    } catch (error) {
      logger.error('Error calculating average age:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.get('/api/students/group/:groupId', studentValidators.getStudentsByGroup, async (req: Request, res: Response): Promise<void> => {
    if (handleValidationErrors(req, res)) return;

    try {
      const groupId = decodeURIComponent(req.params.groupId);
      const students = await studentService.getStudentsByGroup(groupId);
      res.status(200).json(students);
    } catch (error) {
      logger.error('Error fetching students by group:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.get('/api/students', async (_req: Request, res: Response): Promise<void> => {
    try {
      const students = await studentService.getAllStudents();
      res.status(200).json(students);
    } catch (error) {
      logger.error('Error fetching students:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.post('/api/students', studentValidators.addStudent, async (req: Request, res: Response): Promise<void> => {
    if (handleValidationErrors(req, res)) return;

    try {
      const { id, name, age, group } = req.body;
      const student = await studentService.addStudent({
        id: parseInt(id),
        name,
        age: parseInt(age),
        group,
      });
      res.status(201).json(student);
    } catch (error: any) {
      if (error.message?.includes('already exists')) {
        res.status(400).json({ error: error.message });
        return;
      }
      logger.error('Error adding student:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.get('/api/students/:id', studentValidators.getStudentById, async (req: Request, res: Response): Promise<void> => {
    if (handleValidationErrors(req, res)) return;

    try {
      const id = parseInt(req.params.id);
      const student = await studentService.getStudentById(id);

      if (!student) {
        res.status(404).json({ error: `Student with id ${id} not found` });
        return;
      }

      res.status(200).json(student);
    } catch (error) {
      logger.error('Error fetching student:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.put('/api/students/:id', studentValidators.updateStudent, async (req: Request, res: Response): Promise<void> => {
    if (handleValidationErrors(req, res)) return;

    try {
      const id = parseInt(req.params.id);
      const { name, age, group } = req.body;
      const student = await studentService.updateStudent(id, {
        name,
        age: parseInt(age),
        group,
      });
      res.status(200).json(student);
    } catch (error: any) {
      if (error.message?.includes('not found')) {
        res.status(404).json({ error: error.message });
        return;
      }
      logger.error('Error updating student:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.delete('/api/students/:id', studentValidators.removeStudent, async (req: Request, res: Response): Promise<void> => {
    if (handleValidationErrors(req, res)) return;

    try {
      const id = parseInt(req.params.id);
      const student = await studentService.removeStudent(id);
      res.status(200).json({ message: 'Student removed successfully', student });
    } catch (error: any) {
      if (error.message?.includes('not found')) {
        res.status(404).json({ error: error.message });
        return;
      }
      logger.error('Error removing student:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });


  router.post('/api/backup/start', (_req: Request, res: Response): void => {
    if (backupService.isRunning()) {
      res.status(200).json({ message: 'Backup service is already running', status: 'running' });
    } else {
      backupService.start();
      res.status(200).json({ message: 'Backup service started', status: 'running' });
    }
  });

  router.post('/api/backup/stop', (_req: Request, res: Response): void => {
    if (!backupService.isRunning()) {
      res.status(200).json({ message: 'Backup service is already stopped', status: 'stopped' });
    } else {
      backupService.stop();
      res.status(200).json({ message: 'Backup service stopped', status: 'stopped' });
    }
  });

  router.get('/api/backup/status', (_req: Request, res: Response): void => {
    const status = backupService.getStatus();
    res.status(200).json({ status });
  });

  return router;
}

export { prisma };

