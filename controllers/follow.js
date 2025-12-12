// Importar modelo
const Follow = require("../models/follow");
const User = require("../models/user");

// Importar servicios

const followServices = require("../services/followServices");

// Importar Dependencias
const mongoosePaginate = require("mongoose-pagination");

//Acciones de prueba

const pruebaFollow = (req,res) => {
    return res.status(200).send({
        message: "Mensaje enviado desde: controllers/follow.js"

    });


}
// Accion de guardar un follow(accion de seguir)
const save = (req,res) => {
    // Conseguir datos por body
    const params = req.body;

    // Sacar id del usuario identificado
    const identity = req.user;

    // Crear objeto con modelo follow

    let userToFolow = new Follow({
        user: identity.id,
        followed: params.followed
    });
 
    // guardar objeto en base de datos
    userToFolow.save((error,followStored) =>{
        if(error || !followStored){
            return res.status(500).send({
                status: "error",
                messge: "No se ha podido seguir al usuario"
            });

        }
         return res.status(200).send({
            status: "sucess",
            identity: req.user,
            follow: followStored

       
        });

    });

    



   
}
// Accion de borrar un follow (Accion de dejar de seguir)
const unfollow = (req,res) =>{
    // Recoger el id del usuario identificado
    const userId  = req.user.id;

    // Rocoger el id  del usuario que sigo y quiero dejar de seguir
        const followedId = req.params.id;
    // find de las concidencias y hacer remove
    Follow.find({
        "user": userId,
        "followed": followedId
    }).remove((error,followDelete) => {

        if(error || !followDelete){
            return res.status(500).send({
            status: "error",
            messange: "No has dejado de seguir a nadie"

       
        });

        }
        return res.status(200).send({
            status: "sucess",
            message: "Follow elimminado correctamente",
            
    
        });

    });  

}
// Accion de listado de usuarios que cualquier esta siguiendo (siguiendo)
const following = (req,res) =>{

    // Sacar el id del usuario identificado
    let userId = req.user.id;

    // comprobar si me llego el id por paramatro en url
    if(req.params.id) userId = req.params.id;
    //Comprobar si me llega la pagina, si no la pagina 1
    let page = 1;
    if(req.params.page) page = req.params.page;
    // Usuarios por pagina quiero mostrar
    const itemsPerPage = 5;



    // find o follow, popular datos de los usuarios y paginar con mogoose paginate
    Follow.find(({user:userId}))
    .populate("user followed","-password -role -__v")
    .paginate(page,itemsPerPage, async(error,follows,total) => {
    //listado de usuarios de jose, y soy diego
    // Sacar un array de los ids de los usuarios que me siguen y los que sigo con jose
        let followUserIds = await followServices.followUserIds(req.user.id);
        return res.status(200).send({
            status: "sucess",
            message: "Listado de usuarios de que estoy siguiendo",
            follows,
            total,
            pages: Math.ceil(total/itemsPerPage),
            user_following: followUserIds.following,
            user_follow_me: followUserIds.followers

    
        });

    });

   
   
}

// Accion listado de usuarios que siguen a cualquier otro usuario (soy seguido)
const followers = (req,res) =>{
    // Sacar el id del usuario identificado
    let userId = req.user.id;

    // comprobar si me llego el id por paramatro en url
    if(req.params.id) userId = req.params.id;
    //Comprobar si me llega la pagina, si no la pagina 1
    let page = 1;
    if(req.params.page) page = req.params.page;
    // Usuarios por pagina quiero mostrar
    const itemsPerPage = 5;

    // find o follow, popular datos de los usuarios y paginar con mogoose paginate
    Follow.find(({followed:userId}))
    .populate("user followed","-password -role -__v")
    .paginate(page,itemsPerPage, async(error,follows,total) => {
    
        let followUserIds = await followServices.followUserIds(req.user.id);
        return res.status(200).send({
            status: "sucess",
            message: "Listado de usuarios que me siguen",
            follows,
            total,
            pages: Math.ceil(total/itemsPerPage),
            user_following: followUserIds.following,
            user_follow_me: followUserIds.followers

    
        });
    });

}
//Exportar Acciones
module.exports ={
    pruebaFollow,
    save,
    unfollow,
    following,
    followers
}