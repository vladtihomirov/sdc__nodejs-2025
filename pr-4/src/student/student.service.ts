import { Student } from '@prisma/client';
import { StudentRepository } from './student.repository';
import { Logger } from '../logger/logger';
import {UpdateStudentDto} from "./dto/update-student.dto";
import {CreateStudentDto} from "./dto/create-student.dto";

export class StudentService {
  private repository: StudentRepository;
  private logger = Logger.getInstance();

  constructor(repository: StudentRepository) {
    this.repository = repository;
  }

  async getAllStudents(): Promise<Student[]> {
    return await this.repository.findAll();
  }

  async getStudentById(id: number): Promise<Student | null> {
    return await this.repository.findById(id);
  }

  async getStudentsByGroup(group: string): Promise<Student[]> {
    return await this.repository.findByGroup(group);
  }

  async addStudent(data: CreateStudentDto): Promise<Student> {
    const exists = await this.repository.exists(data.id);
    if (exists) {
      throw new Error(`Student with id ${data.id} already exists`);
    }

    const student = await this.repository.create(data);
    this.logger.log(`Added student ${data.name}:`, student);
    return student;
  }

  async updateStudent(id: number, data: UpdateStudentDto): Promise<Student> {
    const exists = await this.repository.exists(id);
    if (!exists) {
      throw new Error(`Student with id ${id} not found`);
    }

    const student = await this.repository.update(id, data);
    this.logger.log(`Updated student with ID ${id}`);
    return student;
  }

  async removeStudent(id: number): Promise<Student> {
    const exists = await this.repository.exists(id);
    if (!exists) {
      throw new Error(`Student with id ${id} not found`);
    }

    const student = await this.repository.delete(id);
    this.logger.log(`Removed student with ID ${id}`);
    return student;
  }

  async calculateAverageAge(): Promise<number> {
    return await this.repository.calculateAverageAge();
  }
}

