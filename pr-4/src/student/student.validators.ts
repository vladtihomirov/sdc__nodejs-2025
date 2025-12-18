import { body, param, ValidationChain } from 'express-validator';

export const studentValidators = {
  addStudent: [
    body('id')
      .isInt({ min: 1 })
      .withMessage('ID must be a positive integer'),
    body('name')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Name is required and must be a non-empty string'),
    body('age')
      .isInt({ min: 1, max: 120 })
      .withMessage('Age must be an integer between 1 and 120'),
    body('group')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Group is required and must be a non-empty string'),
  ] as ValidationChain[],

  updateStudent: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('ID must be a positive integer'),
    body('name')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Name is required and must be a non-empty string'),
    body('age')
      .isInt({ min: 1, max: 120 })
      .withMessage('Age must be an integer between 1 and 120'),
    body('group')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Group is required and must be a non-empty string'),
  ] as ValidationChain[],

  getStudentById: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('ID must be a positive integer'),
  ] as ValidationChain[],

  removeStudent: [
    param('id')
      .isInt({ min: 1 })
      .withMessage('ID must be a positive integer'),
  ] as ValidationChain[],

  getStudentsByGroup: [
    param('groupId')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Group ID is required and must be a non-empty string'),
  ] as ValidationChain[],
};

