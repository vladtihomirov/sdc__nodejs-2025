import { PrismaClient, Student } from '@prisma/client';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';

export class StudentRepository {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async findAll(): Promise<Student[]> {
    return this.prisma.student.findMany({
      orderBy: {id: 'asc'},
    });
  }

  async findById(id: number): Promise<Student | null> {
    return this.prisma.student.findUnique({
      where: {id},
    });
  }

  async findByGroup(group: string): Promise<Student[]> {
    return this.prisma.student.findMany({
      where: {group},
      orderBy: {id: 'asc'},
    });
  }

  async create(data: CreateStudentDto): Promise<Student> {
    return this.prisma.student.create({
      data,
    });
  }

  async update(id: number, data: UpdateStudentDto): Promise<Student> {
    return this.prisma.student.update({
      where: {id},
      data,
    });
  }

  async delete(id: number): Promise<Student> {
    return this.prisma.student.delete({
      where: {id},
    });
  }

  async calculateAverageAge(): Promise<number> {
    const result = await this.prisma.student.aggregate({
      _avg: {
        age: true,
      },
    });
    return result._avg.age ? Math.floor(result._avg.age) : 0;
  }

  async exists(id: number): Promise<boolean> {
    const student = await this.prisma.student.findUnique({
      where: { id },
      select: { id: true },
    });
    return student !== null;
  }
}

