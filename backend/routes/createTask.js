import {Router} from 'express';
import {
    getTasks,
    getTask,
    createTask,
    deleteTask,
    updateTask
} from '../controllers/taskController.js';

const router = Router();

router.get('/', getTasks);
router.get('/:id', getTask);
router.post('/', createTask);
router.delete('/:id', deleteTask);
router.put('/:id', updateTask);

export default router;
