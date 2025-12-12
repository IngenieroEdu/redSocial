
// Importar dependencias y modulos
const bcrypt = require("bcrypt");
const mongoosePaginate = require("mongoose-pagination");
const fs = require("fs");
const path = require("path");


// Importar modelos
const User = require("../models/user");
// Importar servicios
const jwt = require("../services/jwt");
const followServices = require("../services/followServices");
//Acciones de prueba

const pruebaUser = (req,res) => {
    return res.status(200).send({
        message: "Mensaje enviado desde: controllers/user.js",
        usuario: req.user

    });


}

// Registro de Usuarios

const register = (req, res) => {
    // Recoger datos de la peticion
    const params = req.body;

    // Comprobar que me lleguen bien (+ validacion)
    if (!params.name || !params.nick || !params.email || !params.password) {
        return res.status(400).json({
            status: "error",
            message: "Faltan datos por enviar"
        });
    }

    // Normalizar
    params.email = params.email.toLowerCase();
    params.nick = params.nick.toLowerCase();

    // Verificar si email o nick existen o Control de usuarios duplicados
    User.find({
        $or: [
            { email: params.email },
            { nick: params.nick }
        ]
    }).exec((err, existingUsers) => {

        if (err) {
            return res.status(500).json({
                status: "error",
                message: "Error al comprobar usuarios existentes",
                error: err
            });
        }

        if (existingUsers && existingUsers.length > 0) {
            return res.status(400).json({
                status: "error",
                message: "El usuario ya existe"
            });
        }

        // Cifrar contraseña con callback
        bcrypt.hash(params.password, 10, (err, hashedPwd) => {

            if (err) {
                return res.status(500).json({
                    status: "error",
                    message: "Error al encriptar la contraseña",
                    error: err
                });
            }

            // Reemplazar password por la cifrada
            params.password = hashedPwd;

            // Crear usuario
            const user_to_save = new User(params);

            // Guardar con callback
            user_to_save.save((err, userStored) => {

                if (err || !userStored) {
                    return res.status(500).json({
                        status: "error",
                        message: "Error al guardar el usuario",
                        error: err
                    });
                }

                return res.status(201).json({
                    status: "success",
                    message: "Usuario registrado correctamente",
                    user: userStored
                });

            });
        });
    });
};
const login = (req, res) => {

    
    const params = req.body;

    // Validación básica
    if (!params.email || !params.password) {
        return res.status(400).json({
            status: "error",
            message: "Faltan datos por enviar"
        });
    }

    // Buscar usuario por email usando callback
    User.findOne({ email: params.email.toLowerCase() }).exec((error, user) => {

        if (error) {
            return res.status(500).json({
                status: "error",
                message: "Error en la petición de usuario",
                error
            });
        }

        if (!user) {
            return res.status(404).json({
                status: "error",
                message: "No existe el usuario"
            });
        }

        // Comprobar contraseña con callback
        bcrypt.compare(params.password, user.password, (error, pwd) => {

            if (error) {
                return res.status(500).json({
                    status: "error",
                    message: "Error al comprobar la contraseña",
                    error
                });
            }

            if (!pwd) {
                return res.status(400).json({
                    status: "error",
                    message: "No te has identificado correctamente"
                });
            }

            // Crear token
            const token = jwt.createToken(user);

            // Respuesta final
            return res.status(200).json({
                status: "success",
                message: "Te has identificado correctamente",
                user: {
                    id: user._id,
                    name: user.name,
                    nick: user.nick
                },
                token
            });

        }); // fin bcrypt.compare

    }); // fin User.findOne

};


const profile = (req, res) => {
    
    // Recibir el parámetro ID desde URL
    const id = req.params.id;

    // Consulta del usuario por ID usando callback
    User.findById(id)
        .select("-password -role")
        .exec(async(err, userProfile) => {

            if (err) {
                return res.status(500).json({
                    status: "error",
                    message: "Error en la consulta de usuario",
                    error: err
                });
            }

            if (!userProfile) {
                return res.status(404).json({
                    status: "error",
                    message: "El usuario no existe"
                });
            }
            // informacion de seguimiento
            const followInfo = await followServices.followThisUser(req.user.id, id);

            // Devolver Respuesta
            return res.status(200).json({
                status: "success",
                user: userProfile,
                following: followInfo.following,
                followers: followInfo.followers
            });
        });
};

const list = (req, res) => {
     // Controlar en que pagina estamos
    let page = req.params.page ? parseInt(req.params.page) : 1;
    // Consulta con mongoose paginate
    let itemsPerPages = 5;

    User.find().sort('_id').paginate(page,itemsPerPages, async(error,user,total) => {
        if (error || !user) {
                return res.status(404).send({
                status: "error",
                message: "No hay usuarios disponibles",
                error
            });
        }
        // Sacar un array de los ids de los usuarios que me siguen y los que sigo con jose
        let followUserIds = await followServices.followUserIds(req.user.id);
        // Devolver el resultado y informacion de los seguidores

        return res.status(200).json({
            status: "success",
            user,
            page,
            itemsPerPages,
            total,
            pages: Math.ceil(total/itemsPerPages),
            user_following: followUserIds.following,
            user_follow_me: followUserIds.followers

        });
    });
}

const update = (req,res) => {
    //Recoger informacion del usuario actualizar.
    let userIdentity = req.user;
    let userToUpdate = req.body;

    //Eliminar campos sobrantes.
    delete userToUpdate.iat;
    delete userToUpdate.exp;
    delete userToUpdate.role;
    delete userToUpdate.image;

    //Comprobar si el usuario ya existe.
    User.find({
        $or: [
            { email: userToUpdate.email.toLowerCase()},
            { nick: userToUpdate.nick.toLowerCase()}
        ]
    }).exec(async(err, users) => {

        if (err) {
            return res.status(500).json({
                status: "error",
                message: "Error al comprobar usuarios existentes",
                error: err
            });
        }
        let userIsset = false;
        users.forEach(user =>{
            if(user && user._id != userIdentity.id) user = true;
        })
        
        if (userIsset == true) {
            return res.status(400).json({
                status: "Sucess",
                message: "El usuario ya existe"
            });
        }

        // Cifrar la contraseña 
        if(userToUpdate.password){
        
            let pwd = await bcrypt.hash(userToUpdate.password,10);
            userToUpdate.password = pwd;

            
        }
         
        //Buscar y Actualizar
        User.findByIdAndUpdate(userIdentity.id,userToUpdate,{new:true},(error,userUpdated) => {

            if(error || !userUpdated){
                 return res.status(500).json({
                    status: "error",
                    message: "Error al actualizar",
                    error: err
                });

            }
            // Devolver Respuesta
            return res.status(200).send({
            status: "success",
            message: "Metodo para actualizar usuario",
            user: userUpdated
        });

        });
        
    
    });
   
}

const upload = (req,res) => {
    // Recoger fichero de imagen y comprobar que existen
    if(!req.file){
        return res.status(404).send({
            status: "error",
            message: "Peticion no incluye la imagen"
                    
        });
    }
    // Conseguir el nombre del archivo.
    let image = req.file.originalname;

    // Sacar la extension del archivo.
    // Borrar el archivvo subido
    const imageSplit = image.split("\.");
    const extension = imageSplit[1];
    //Devolver respuesta negativa
    // Comprobar extension.

    if(extension != "png" && extension != "jpg" && extension != "jpeg" && extension != "gif"){
        const filePath = req.file.path;
        const fileDeleted =  fs.unlinkSync(filePath);
        return res.status(400).send({
            status: "error",
            message: "Extension del fichero invalido"
        })

         

    }

    // Si no es correcto, guardar imagen en base de datos.
    User.findOneAndUpdate({_id: req.user.id}, {image: req.file.filename}, {new: true,runValidators: true}, (error,userUpdated) => {
         // Devolver Respuesta.
        if(error || !userUpdated){
            return res.status(500).send({
                status: "error",
                message: "Error en la subida del avatar"
                
            })

        }

        return res.status(200).send({
        status: "success",
        user: userUpdated,
        file: req.file

        });

    });

   
}

const avatar = (req,res) => {

    // Sacar el parametro de la url
    const file = req.params.file;

    // Mostrar el path real de la imagen 
    const filePath = "./uploads/avatars/"+file;

    //Comprobar que existe
    fs.stat(filePath, (error,exists) => {
        if(!exists) {
            return res.status(404).send({
            status:"error",
             message:"No existe la imagen"
            });
        }  
        // Devolver un file consigue el archivo para luego enviarlo
        return res.sendFile(path.resolve(filePath));
           
        


    });

   
}



module.exports = {
    pruebaUser,
    register,
    login,
    profile,
    list,
    update,
    upload,
    avatar
    
    
}