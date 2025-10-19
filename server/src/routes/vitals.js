const express = require('express');
const {
  addVital,
  getUserVitals,
  getVitalStats,
  updateVital,
  deleteVital
} = require('../controllers/vitalController');
const { vitalValidator } = require('../validators/medicalValidator');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, vitalValidator, addVital);
router.get('/', protect, getUserVitals);
router.get('/stats', protect, getVitalStats);
router.put('/:id', protect, vitalValidator, updateVital);
router.delete('/:id', protect, deleteVital);

module.exports = router;