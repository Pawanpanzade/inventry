import express from 'express';
import { addCategory, getCategories, updateCategory, deleteCategory} from '../controllers/categoryController.js';
import authMiddleware from '../middleware/authMiddleware.js';


const router = express.Router();

router.post('/add',authMiddleware, addCategory);
router.get('/',authMiddleware, getCategories);
router.put('/:id',authMiddleware, updateCategory); // Assuming you have an updateCategory controller
router.delete('/:id',authMiddleware, deleteCategory); // Assuming you have a deleteCategory controller

export default router;

