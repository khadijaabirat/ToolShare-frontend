const express= require('express');
const router= express.Router();
const reservationController=require('../controllers/reservationController');
const authMiddleware=require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

const backOffice = [authMiddleware, roleMiddleware('Admin','Gestionnaire')];

router.post('/',authMiddleware,reservationController.Create);
router.get('/my',authMiddleware,reservationController.getMyReservations);
router.get('/planning',...backOffice,reservationController.getPlanning);
router.get('/overdue',...backOffice,reservationController.getOverdueBorrowings);
router.delete('/:id',authMiddleware,reservationController.annulerReservation);
router.get('/',...backOffice,reservationController.getReservations);
router.get('/:id',authMiddleware,reservationController.getReservationById);
router.post('/:id/handover',...backOffice,reservationController.enregistrerRemise);
router.post('/:id/return',...backOffice,reservationController.enregistrerRetour);
module.exports= router;
