const Reservation= require('../models/Reservation');
const Materiel=require('../models/Materiel');
class reservationRepository{
    async findOverlappingReservation(materielId, ndateDebut, ndateFin) {
        return await Reservation.findOne({
            materielId: materielId,
            statut: { $in: ['CONFIRMEE', 'EN_COURS'] },
            dateDebut: { $lt: ndateFin },
            dateFin: { $gt: ndateDebut }
        });
    }


    async createReservation(data){
        return await Reservation.create(data);
    }


    async getMyReservations(userId){
        return await Reservation.find({userId:userId})
        .populate('materielId','nom description')
        .populate('magasinId','nom adresse site')
    }

    async annulerReservation(id){
        return await Reservation.findByIdAndUpdate(id , {statut:"ANNULEE"},
            {
            new:true,
            runValidators:true
        }
    );
   }
   async getReservation(id){
return await Reservation.findById(id);
   }
   async getReservationDetails(id){
    return await Reservation.findById(id)
      .populate('materielId','nom reference statut')
      .populate('magasinId','nom adresse site')
      .populate('userId','nom prenom email')
      .lean();
   }
   async getReservationWithFilter(filter){
    const Reservations=await Reservation.find(filter)
    .populate('materielId','nom reference')
    .populate('userId','nom prenom email');
    return Reservations;
   }

   async getOverdueReservations(filter = {}){
    const now = new Date();
    return await Reservation.find({
      ...filter,
      statut: { $in: ['CONFIRMEE', 'EN_COURS'] },
      dateFin: { $lt: now }
    })
      .populate('materielId','nom reference')
      .populate('magasinId','nom site')
      .populate('userId','nom prenom email')
      .sort({ dateFin: 1 })
      .lean();
   }

   async getPlanning(filter = {}){
    return await Reservation.find(filter)
      .populate('materielId','nom reference')
      .populate('magasinId','nom site')
      .populate('userId','nom prenom email')
      .sort({ dateDebut: 1 })
      .lean();
   }


   async enregistrerRemise(id, dateSortie) {
     return await Reservation.findByIdAndUpdate(
         id,
         { statut: 'EN_COURS', dateReelleSortie: dateSortie },
         { new: true, runValidators: true }
     );
   }

   async enregistrerRetour(id, { dateReelleRetour, date, etatRetour, retardConstate, statut, status }) {
    const dateToSave = dateReelleRetour || date || new Date();
    const statutToSave = statut || status || 'DISPONIBLE';
    const reservation = await Reservation.findByIdAndUpdate(
        id,
        { dateReelleDeReteur: dateToSave, etatRetour, retardConstate, statut: 'TERMINEE' },
        { new: true, runValidators: true }
    );
    if (reservation && reservation.materielId) {
        await Materiel.findByIdAndUpdate(
            reservation.materielId,
            { statut: statutToSave },
            { new: true, runValidators: true }
        );
    }
    return reservation;
   }


}
module.exports=new reservationRepository();