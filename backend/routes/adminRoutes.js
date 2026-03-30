const express = require('express');
const router = express.Router();
const {
    getAllUsers, toggleBlockUser, deleteUser,
    getAllResources, hardDeleteResource, restoreResource,
    getCategories, createCategory, deleteCategory,
    getStats,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// All routes require auth + admin role
router.use(protect, adminOnly);

// Stats
router.get('/stats', getStats);

// User management
router.get('/users', getAllUsers);
router.put('/users/:id/block', toggleBlockUser);
router.delete('/users/:id', deleteUser);

// Content management
router.get('/resources', getAllResources);
router.delete('/resources/:id', hardDeleteResource);
router.put('/resources/:id/restore', restoreResource);

// Category management
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
