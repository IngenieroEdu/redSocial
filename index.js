//importar dependencias.
const connection = require("./database/connection");
const express = require("express");
const cors = require("cors");

//Mensaje de Bienvenida.
console.log("API NODE para RED SOCIAL arrancada!!");

//conexion a base de datos.
connection()
//crear el servidor node.
const app = express();
const puerto = 3900;

//configurar cors.
app.use(cors());


//convertir los datos de body a objetos js.
app.use(express.json());
app.use(express.urlencoded({extended:true}));

//cargar configuracion de rutas.
const UserRouters = require("./routers/user");
const PublicationRouters = require("./routers/publication");
const FollowRouters = require("./routers/follow");

app.use("/api/user",UserRouters);
app.use("/api/publication",PublicationRouters);
app.use("/api/follow",FollowRouters);
//ruta de prueba
app.get("/ruta-prueba", (req,res) => {
    return res.status(200).json(
        {
            "id":1,
            "nombre": "eduardo",
            "web": "eduardo.com"

        }

    );

})

//poner a el servidor a escuchar peticiones http.
app.listen(puerto, () => 
    {
        console.log("El servidor de node corriendo en el puerto ", puerto);

    } 

)