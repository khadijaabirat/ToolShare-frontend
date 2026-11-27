
const Magasin = require('../models/Magasin');
const Materiel = require('../models/Materiel');

class magasinRepository{
    async createmagasin(data){
      return await Magasin.create({
            nom:data.nom,
            adresse:data.adresse,
            site:data.site
        });

    }

    async findAllMagasins(){
        return await Magasin.find();
    }

    async findMagasinById(id){
        return await Magasin.findById(id);
    }

    async findActiveMagasinById(id){
        return await Magasin.findOne({ _id: id, isActive: true });
    }

    async updateMagasin(id,data){
        return await Magasin.findByIdAndUpdate(id,data,{
            new:true,
            runValidators:true
        });
    }

    async deactiveMagasin(id){
        return await Magasin.findByIdAndUpdate(id,{isActive:false},{
            new:true,
            runValidators:true
        });
    }
    async getMagasinActive(){
        return await Magasin.find({isActive:true});
    }

    // Catalogue public d'un magasin : uniquement le matériel actif.
    async findMaterialsByMagasin(magasinId){
        return await Materiel.find({ magasinId, isActive: true })
            .select('reference nom categorie description statut magasinId')
            .sort({ nom: 1 });
    }
}
module.exports=new magasinRepository();
