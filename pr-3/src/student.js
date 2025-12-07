const JsonStorage = require('./json-storage');
const path = require('path');
const Logger = require('./logger').getInstance();

class Student {
    /**
     * @param {number} id
     * @param {string} name
     * @param {number} age
     * @param {string} group
     */
    constructor(id, name, age, group) {
        this.id = id;
        this.name = name;
        this.age = age;
        this.group = group;
    }
}

class StudentRepository {
    #studentStorage = new JsonStorage(path.join(process.cwd(), "students.json"))

    constructor() {
        // Initialize storage if it doesn't exist
        if (!this.#studentStorage.load()) {
            this.#studentStorage.save([]);
        }
    }

    addStudent(id, name, age, group) {
        const student = new Student(id, name, age, group);
        const existingStudents = this.getAllStudents();

        // Check if student with this ID already exists
        if (existingStudents.find(s => s.id === id)) {
            throw new Error(`Student with id ${id} already exists`);
        }

        existingStudents.push(student);
        this.#studentStorage.save(existingStudents);
        Logger.log(`Added student ${name}: `, student);

        return student;
    }

    updateStudent(id, name, age, group) {
        const existingStudents = this.getAllStudents();
        const index = existingStudents.findIndex(student => student.id === id);

        if (index === -1) {
            throw new Error(`Student with id ${id} not found`);
        }

        const updatedStudent = new Student(id, name, age, group);
        existingStudents[index] = updatedStudent;
        this.#studentStorage.save(existingStudents);
        Logger.log(`Updated student with ID ${id}`);

        return updatedStudent;
    }

    removeStudent(id) {
        const existingStudents = this.getAllStudents();
        const student = existingStudents.find(student => student.id === id);

        if (!student) {
            throw new Error(`Student with id ${id} not found`);
        }

        this.#studentStorage.save(existingStudents.filter(student => student.id !== id));
        Logger.log(`Removed student with ID ${id}`);

        return student;
    }

    getStudentById(id) {
        const existingStudents = this.getAllStudents();
        return existingStudents.find(student => student.id === id) || null;
    }

    getStudentsByGroup(group) {
        const existingStudents = this.getAllStudents();
        return existingStudents.filter(student => student.group === group) || [];
    }

    getAllStudents() {
        return this.#studentStorage.load() || [];
    }

    replaceAllStudents(students) {
        // Validate students array
        if (!Array.isArray(students)) {
            throw new Error('Students must be an array');
        }

        // Validate each student object
        for (const student of students) {
            if (!student.id || !student.name || !student.age || !student.group) {
                throw new Error('Each student must have id, name, age, and group');
            }
        }

        this.#studentStorage.save(students);
        Logger.log(`Replaced all students with ${students.length} new students`);

        return students;
    }

    calculateAverageAge() {
        const existingStudents = this.getAllStudents();
        if (existingStudents.length === 0) {
            return 0;
        }
        return Math.floor(existingStudents.reduce((acc, student) => acc + student.age, 0) / existingStudents.length);
    }

    loadFromFile() {
        const students = this.#studentStorage.load();
        Logger.log('Students loaded from file');
        return students || [];
    }
}

module.exports = {
    Student,
    StudentRepository,
};

