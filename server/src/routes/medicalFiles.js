const express = require('express');
const {
  uploadFile,
  getUserFiles,
  getFile,
  deleteFile,
  getTimeline
} = require('../controllers/medicalFileController');
const { uploadFileValidator } = require('../validators/medicalValidator');
const { protect } = require('../middleware/auth');
const { upload, handleUploadErrors } = require('../middleware/upload');

const router = express.Router();

router.post(
  '/upload',
  protect,
  upload.single('file'),
  handleUploadErrors,
  uploadFileValidator,
  uploadFile
);

router.get('/', protect, getUserFiles);
router.get('/timeline', protect, getTimeline);
router.get('/:id', protect, getFile);
router.delete('/:id', protect, deleteFile);

module.exports = router;