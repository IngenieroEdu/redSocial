// Importar modulos
const jwt = require("jwt-simple");
const moment = require("moment");

// Importar clave secreta
const libsecret = require("../services/jwt");
const secret = libsecret.secret;

// meddleware funcion de authenticacion
exports.auth = (req,res,next) => {

    // Comprobar si no llega la cabezera de auth
    if(!req.headers.authorization){
        return res.status(403).send({
            status: "error",
            message: "La peticion no tiene la cabezera de autenticacion"

        });
    }
    // Limpiar Token
    let token = req.headers.authorization.replace(/[' "]+/g,'');

    // Decodificar el token
    try{
        let payload = jwt.decode(token, secret);
        // comprobar expiracion del token
        if(payload.exp <= moment().unix()){
            return res.status(401).send({
                status: "error",
                message: "Token expirado"
            });

        }
         // Agregar datos de usuarios a request
         req.user = payload;

    }catch(error){
        
         return res.status(404).send({
            status: "error",
            message: "Token expirado",
            error
        });

        

    }

   

    // Pasar a ejecucion de accion
    next();

}