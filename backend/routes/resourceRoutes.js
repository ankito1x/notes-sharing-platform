const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
    uploadResource, getResources, getResource,
    downloadResource, deleteResource, searchResources,
} = require('../controllers/resourceController');
const { protect } = require('../middleware/authMiddleware');

const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

// Cloudinary storage configuration
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'college_resources',
        // resource_type: 'auto' allows non-image files like PDFs, Docs, etc.
        resource_type: 'auto',
    },
});

const fileFilter = (req, file, cb) => {
    const allowed = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'image/jpeg',
        'image/png',
        'text/plain',
    ];
    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF, Word, PPT, images, and text files are allowed'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit
});

router.get('/search', searchResources);
router.get('/', getResources);
router.post('/upload', protect, upload.single('file'), uploadResource);
router.get('/:id', getResource);
router.get('/:id/download', protect, downloadResource);
router.delete('/:id', protect, deleteResource);

module.exports = router;
