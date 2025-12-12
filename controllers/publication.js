const Publication = require("../models/publication");
//Acciones de prueba

const pruebaPublication = (req,res) => {
    return res.status(200).send({
        message: "Mensaje enviado desde: controllers/publication.js"

    });


}

//guardar publicacion

const save = (req,res) => {
    // recoger datos del body
    const params = req.body;

    // si no me llegan dar respuesta negativa
    if(!params.text) {
        return res.status(400).send(
            {status:"error",
            message: "debes enviar el texto de la publicacion "}
        );
    }

    //crear y rellenar el objeto del modelo
    let newPublication = new Publication(params);
    newPublication.user = req.user.id;

    // guardar objeto en la base de datos
    newPublication.save((error,publicationStored) => {
        if(error || !publicationStored) 
             return res.status(400).send(
            {status:"error",
            message: "No se ha guardado la publicacion "}
            
        );
         return res.status(200).send({
         status: "success",
         message: "publicacion guardada",
         publicationStored

         });
    

    });


   
}

//Sacar una publicacion
const detail = (req, res) =>{
    // sacar id de la publicacion de la url
    const publicationId = req.params.id;

    //find con la condicion  del id
    Publication.findById(publicationId,(error, publicationStored) => {

        if(error || !publicationStored){
             return res.status(404).send({
            status: "error",
            message: "No existe la publicacion"
        

        });

        }
        //devolver respuesta
        return res.status(200).send({
            status: "success",
            message: "Mostrar publicacion",
            publication: publicationStored
        });

    });

}

// Eliminar una publicacion
const remove = (req,res) => {
    //Sacar el id de la publicacion a eliminar
    const publicationId = req.params.id;

    // find y luego un remove
    Publication.find({"user":req.user.id, "_id":publicationId}).remove(error => {
        if(error){
            return res.status(500).send({
             status: "error",
             message: "No se ha la publicacion"
            
            });

        }
         //devolver respuesta
            return res.status(200).send({
            status: "success",
             message: "Eliminar publicacion",
             publication: publicationId
            
        });
    });
   
}

//listar todas las publicaciones

// listar publicaciones de un usuario

// subir ficheros

//devolver archivos multimedia imagenes


//Exportar Acciones
module.exports ={
    pruebaPublication,
    save,
    detail,
    remove
}