const User = require('../models/User');
const Resource = require('../models/Resource');
const Category = require('../models/Category');

// ── USER MANAGEMENT ─────────────────────────────────────────

// @desc  Get all users
// @route GET /api/admin/users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ role: 'student' }).sort({ createdAt: -1 });
        res.json({ success: true, total: users.length, users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Block or unblock a user
// @route PUT /api/admin/users/:id/block
const toggleBlockUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        if (user.role === 'admin') return res.status(400).json({ success: false, message: 'Cannot block an admin' });

        user.isBlocked = !user.isBlocked;
        await user.save();

        res.json({ success: true, message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`, user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Delete a user
// @route DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        if (user.role === 'admin') return res.status(400).json({ success: false, message: 'Cannot delete an admin' });

        // Soft-delete all their resources
        await Resource.updateMany({ uploadedBy: user._id }, { isDeleted: true });
        await User.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: 'User and their resources deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ── CONTENT MANAGEMENT ─────────────────────────────────────

// @desc  Get all resources (incl. deleted) for admin
// @route GET /api/admin/resources
const getAllResources = async (req, res) => {
    try {
        const resources = await Resource.find()
            .sort({ createdAt: -1 })
            .populate('uploadedBy', 'name email');
        res.json({ success: true, total: resources.length, resources });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Hard delete a resource (admin)
// @route DELETE /api/admin/resources/:id
const hardDeleteResource = async (req, res) => {
    try {
        const resource = await Resource.findByIdAndDelete(req.params.id);
        if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
        res.json({ success: true, message: 'Resource permanently deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Restore a soft-deleted resource
// @route PUT /api/admin/resources/:id/restore
const restoreResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);
        if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
        resource.isDeleted = false;
        await resource.save();
        res.json({ success: true, message: 'Resource restored', resource });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ── CATEGORY MANAGEMENT ─────────────────────────────────────

// @desc  Get all categories
// @route GET /api/admin/categories
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ type: 1, name: 1 });
        res.json({ success: true, total: categories.length, categories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Create a category
// @route POST /api/admin/categories
const createCategory = async (req, res) => {
    try {
        const { name, type, description } = req.body;
        if (!name || !type) {
            return res.status(400).json({ success: false, message: 'Name and type are required' });
        }
        const existing = await Category.findOne({ name: name.trim(), type });
        if (existing) return res.status(400).json({ success: false, message: 'Category already exists' });

        const category = await Category.create({ name, type, description });
        res.status(201).json({ success: true, category });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Delete a category
// @route DELETE /api/admin/categories/:id
const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
        res.json({ success: true, message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get admin stats
// @route GET /api/admin/stats
const getStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: 'student' });
        const blockedUsers = await User.countDocuments({ role: 'student', isBlocked: true });
        const totalResources = await Resource.countDocuments({ isDeleted: false });
        const deletedResources = await Resource.countDocuments({ isDeleted: true });
        const totalDownloads = await Resource.aggregate([
            { $group: { _id: null, total: { $sum: '$downloads' } } },
        ]);

        res.json({
            success: true,
            stats: {
                totalUsers,
                blockedUsers,
                totalResources,
                deletedResources,
                totalDownloads: totalDownloads[0]?.total || 0,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllUsers, toggleBlockUser, deleteUser,
    getAllResources, hardDeleteResource, restoreResource,
    getCategories, createCategory, deleteCategory,
    getStats,
};
