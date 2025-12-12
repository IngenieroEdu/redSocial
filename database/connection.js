const mongoose = require("mongoose");

const connection = async() => {

    try{
        await mongoose.connect("mongodb://localhost:27017/SocialMexicanRed");
        console.log("conectado correctamente a la db: SocialMexicanRed");

    }catch(error){
        console.log(error);
        throw new Error("No se ha podido conectar a la base de datos!!");

    }
}

module.exports = connection 