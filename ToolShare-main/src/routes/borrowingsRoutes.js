'use strict';

const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const reservationController = require('../controllers/reservationController');

const router = express.Router();

// Suivi des emprunts dont la date de fin prévue est dépassée.
router.get(
  '/overdue',
  authMiddleware,
  roleMiddleware('Admin', 'Gestionnaire'),
  reservationController.getOverdueBorrowings,
);

module.exports = router;
