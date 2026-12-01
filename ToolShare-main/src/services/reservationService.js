const reservationRepository = require("../repositories/reservationRepository");

class reservationService{
idOf(value){
    if(!value) return null;
    if(typeof value === 'string') return value;
    return String(value._id ?? value.id ?? value);
}

assertCanAccess(reservation,user){
    if(!user) {
        const err = new Error('Authentification requise.');
        err.statusCode = 401;
        throw err;
    }
    if(user.role === 'Admin') return;

    const reservationMagasin = this.idOf(reservation.magasinId);
    if(user.role === 'Gestionnaire'){
        if(!user.magasinId || reservationMagasin !== String(user.magasinId)){
            const err = new Error('impossible de consulter cette reservation');
            err.statusCode = 403;
            throw err;
        }
        return;
    }

    const reservationUser = this.idOf(reservation.userId);
    if(reservationUser !== String(user.id)){
        const err = new Error('impossible de consulter cette reservation');
        err.statusCode = 403;
        throw err;
    }
}

withOverdue(reservation){
    const data = typeof reservation.toObject === 'function'
        ? reservation.toObject()
        : { ...reservation };
    const fin = new Date(data.dateFin).getTime();
    data.enRetard = ['CONFIRMEE', 'EN_COURS'].includes(data.statut)
        && Number.isFinite(fin)
        && fin < Date.now();
    return data;
}

async calculeDatesReservation(dateDebut,dureeHeures){
    if(!dureeHeures || dureeHeures<=0 || isNaN(dureeHeures)){
        const err = new Error('la duré obligatoire et doit etre superieur a 0 ');
        err.statusCode=400;
        throw err;
    }
    const debut= new Date(dateDebut);
    if( isNaN(debut.getTime()) || debut< new Date() ){
          const err = new Error('la date debut obligatoire et ne peut pas etre dans le passé ');
        err.statusCode=400;
        throw err;
    }
const dateFin =new Date(debut.getTime()+(dureeHeures*60*60*1000));
return {
    dateDebut:debut,
    dureeHeures:Number(dureeHeures),
    dateFin:dateFin
}
}




async checkAvailability(materielId, ndateDebut, ndateFin){
const  reservation = await reservationRepository.findOverlappingReservation(materielId, ndateDebut, ndateFin);
if(reservation){
        const err = new Error('ce matériel est déjà réservé');
        err.statusCode=409;
        throw err;
}
return true;
}


async createReservation({userId,magasinId,materielId,dateDebut,dureeHeures}){
    const dates = await this.calculeDatesReservation(dateDebut,dureeHeures);
    if(await this.checkAvailability(materielId,dates.dateDebut,dates.dateFin)){
        return await reservationRepository.createReservation({userId,magasinId,materielId, ...dates});
    }
}

async getMyReservation(userId){
return await reservationRepository.getMyReservations(userId);
}

async getReservationById(id,user){
    const reservation = await reservationRepository.getReservationDetails(id);
    if(!reservation){
        const err = new Error('la reservation introuvable');
        err.statusCode=404;
        throw err;
    }
    this.assertCanAccess(reservation,user);
    return this.withOverdue(reservation);
}

async getOverdueReservations(user){
    if(!user) {
        const err = new Error('Authentification requise.');
        err.statusCode = 401;
        throw err;
    }
    const filter = {};
    if(user.role === 'Gestionnaire'){
        if(!user.magasinId){
            const err = new Error('votre compte gestionnaire n a pas de magasin');
            err.statusCode = 403;
            throw err;
        }
        filter.magasinId = user.magasinId;
    }
    const reservations = await reservationRepository.getOverdueReservations(filter);
    return reservations.map((reservation) => this.withOverdue(reservation));
}

async getPlanning(user,filters = {}){
    if(!user) {
        const err = new Error('Authentification requise.');
        err.statusCode = 401;
        throw err;
    }
    const query = {};
    if(filters.statut) query.statut = filters.statut;
    if(filters.magasinId) query.magasinId = filters.magasinId;

    if(filters.from){
        const from = new Date(filters.from);
        if(Number.isNaN(from.getTime())){
            const err = new Error('la date de debut du planning est invalide');
            err.statusCode = 400;
            throw err;
        }
        query.dateFin = { ...(query.dateFin || {}), $gt: from };
    }
    if(filters.to){
        const to = new Date(filters.to);
        if(Number.isNaN(to.getTime())){
            const err = new Error('la date de fin du planning est invalide');
            err.statusCode = 400;
            throw err;
        }
        query.dateDebut = { ...(query.dateDebut || {}), $lt: to };
    }

    if(user.role === 'Gestionnaire'){
        if(!user.magasinId){
            const err = new Error('votre compte gestionnaire n a pas de magasin');
            err.statusCode = 403;
            throw err;
        }
        query.magasinId = user.magasinId;
    }

    const reservations = await reservationRepository.getPlanning(query);
    return reservations.map((reservation) => this.withOverdue(reservation));
}


async annulationReservation(id,userId){
    const reservation = await reservationRepository.getReservation(id);

    if(!reservation ){
const err = new Error('la reservation et introuvable ou sa date on passé');
err.statusCode=404;
throw err;
    }
        if( reservation.dateDebut< new Date() || reservation.userId.toString()!==userId.toString() || reservation.statut!="CONFIRMEE"){
const err = new Error(' la date de reservation dans passé ou la annulation pas possible ');
err.statusCode=400;
throw err;
    }
    return await reservationRepository.annulerReservation(id);
}


async getreservationsWithFilter(user,filter){
   
    const query={...filter};
   if(user.role === 'Gestionnaire' ){
       if(!user.magasinId){
           const err = new Error('error');
           err.statusCode =403;
           throw err;
        }
        query.magasinId=user.magasinId;
    return await reservationRepository.getReservationWithFilter(query);
  }  
  if(user.role ==='Admin'){
    return await reservationRepository.getReservationWithFilter(filter);
  }
}

async enregistrerRemise(reservationId,user){
    const reservation= await reservationRepository.getReservation(reservationId);
    if(!reservation){
        const err = new Error('la reservation introuvable');
        err.statusCode=404;
        throw err;
    }
    if(user.role==='Gestionnaire'){
        if(user.magasinId?.toString()!==reservation.magasinId?.toString()){
            const err = new Error('impossible de modifier cette reservation ');
            err.statusCode=403;
            throw err;
        }
    }
    if(reservation.statut!=='CONFIRMEE'){
        const err = new Error('impossible de modifier cette reservation ');
        err.statusCode=403;
        throw err;
    }
    return await reservationRepository.enregistrerRemise(reservationId, new Date());
}

async enregistrerRetour(reservationId,user,etatRetour,retardConstate = false){
     if(typeof retardConstate !== 'boolean'){
         const err = new Error('retardConstate doit etre un booleen');
         err.statusCode=400;
         throw err;
     }
     if(!etatRetour){
        const err = new Error('etat obligatoire');
        err.statusCode=400;
        throw err;
    }
    const reservation= await reservationRepository.getReservation(reservationId);
    if(!reservation){
        const err = new Error('la reservation introuvable');
        err.statusCode=404;
        throw err;
    }
    if(user.role==='Gestionnaire'){
        if(user.magasinId?.toString()!==reservation.magasinId?.toString()){
             const err = new Error('impossible de modifier cette reservation ');
        err.statusCode=403;
        throw err;
        }
    }
      if (reservation.statut === 'TERMINEE' || reservation.statut === 'ANNULEE'){
   const err = new Error('impossible de modifier cette reservation ');
        err.statusCode=403;
        throw err;
        }
        const date= new Date();
        let status="DISPONIBLE";
        if(etatRetour =='ENDOMMAGE'){
            status="INDISPONIBLE"
        }
      
        return await reservationRepository.enregistrerRetour(reservationId, {
            dateReelleRetour: date,
            etatRetour,
            retardConstate,
            statut: status
        });
}
}
module.exports=new reservationService();