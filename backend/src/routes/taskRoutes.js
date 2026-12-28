import { Router } from 'express';
import * as taskController from '../controllers/taskController.js';
import { validate } from '../middleware/validate.js';
import {
  createTaskSchema,
  listTasksSchema,
  taskIdSchema,
  updateTaskSchema,
} from '../validators/taskValidators.js';

const router = Router();

router.get('/', validate({ query: listTasksSchema }), taskController.listTasks);
router.post('/', validate({ body: createTaskSchema }), taskController.createTask);
router.get('/:id', validate({ params: taskIdSchema }), taskController.getTask);
router.patch('/:id', validate({ params: taskIdSchema, body: updateTaskSchema }), taskController.updateTask);
router.delete('/:id', validate({ params: taskIdSchema }), taskController.deleteTask);

export default router;
