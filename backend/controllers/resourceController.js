const Resource = require('../models/Resource');
const path = require('path');
const fs = require('fs');

// @desc  Upload a new resource
// @route POST /api/resources/upload
const uploadResource = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        const { title, description, subject, semester, tags } = req.body;

        if (!title || !subject || !semester) {
            return res.status(400).json({ success: false, message: 'Title, subject and semester are required' });
        }

        const tagsArray = tags ? tags.split(',').map((t) => t.trim()) : [];

        const resource = await Resource.create({
            title,
            description,
            subject,
            semester,
            tags: tagsArray,
            fileUrl: req.file.path, // Cloudinary URL
            fileName: req.file.originalname,
            fileType: req.file.mimetype,
            fileSize: req.file.size,
            uploadedBy: req.user._id,
        });

        await resource.populate('uploadedBy', 'name email');

        res.status(201).json({ success: true, resource });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get all resources (paginated)
// @route GET /api/resources
const getResources = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        const filter = { isDeleted: false };
        if (req.query.subject) filter.subject = { $regex: req.query.subject, $options: 'i' };
        if (req.query.semester) filter.semester = { $regex: req.query.semester, $options: 'i' };

        const total = await Resource.countDocuments(filter);
        const resources = await Resource.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('uploadedBy', 'name email');

        res.json({
            success: true,
            total,
            page,
            pages: Math.ceil(total / limit),
            resources,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get single resource
// @route GET /api/resources/:id
const getResource = async (req, res) => {
    try {
        const resource = await Resource.findOne({ _id: req.params.id, isDeleted: false }).populate(
            'uploadedBy',
            'name email'
        );

        if (!resource) {
            return res.status(404).json({ success: false, message: 'Resource not found' });
        }

        res.json({ success: true, resource });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Download a resource (increment counter)
// @route GET /api/resources/:id/download
const downloadResource = async (req, res) => {
    try {
        const resource = await Resource.findOne({ _id: req.params.id, isDeleted: false });

        if (!resource) {
            return res.status(404).json({ success: false, message: 'Resource not found' });
        }

        // Increment download count
        resource.downloads += 1;
        await resource.save();

        // Redirect to Cloudinary URL for download/viewing
        res.redirect(resource.fileUrl);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Delete a resource (soft delete by owner or admin hard delete)
// @route DELETE /api/resources/:id
const deleteResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({ success: false, message: 'Resource not found' });
        }

        const isOwner = resource.uploadedBy.toString() === req.user._id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this resource' });
        }

        resource.isDeleted = true;
        await resource.save();

        res.json({ success: true, message: 'Resource deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Search resources
// @route GET /api/resources/search
const searchResources = async (req, res) => {
    try {
        const { q, subject, semester } = req.query;
        const filter = { isDeleted: false };

        if (q) {
            filter.$or = [
                { title: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } },
                { subject: { $regex: q, $options: 'i' } },
                { tags: { $elemMatch: { $regex: q, $options: 'i' } } },
            ];
        }
        if (subject) filter.subject = { $regex: subject, $options: 'i' };
        if (semester) filter.semester = { $regex: semester, $options: 'i' };

        const resources = await Resource.find(filter)
            .sort({ createdAt: -1 })
            .limit(20)
            .populate('uploadedBy', 'name email');

        res.json({ success: true, results: resources.length, resources });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { uploadResource, getResources, getResource, downloadResource, deleteResource, searchResources };
