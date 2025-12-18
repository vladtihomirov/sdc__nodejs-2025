import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  await prisma.student.deleteMany();

  const students = [
    { id: 1, name: 'Alice Johnson', age: 20, group: 'CS-101' },
    { id: 2, name: 'Bob Smith', age: 21, group: 'CS-101' },
    { id: 3, name: 'Charlie Brown', age: 19, group: 'CS-102' },
    { id: 4, name: 'Diana Prince', age: 22, group: 'CS-102' },
    { id: 5, name: 'Ethan Hunt', age: 20, group: 'CS-103' },
  ];

  for (const student of students) {
    await prisma.student.create({
      data: student,
    });
    console.log(`Created student: ${student.name}`);
  }

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

