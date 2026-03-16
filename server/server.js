import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fileUpload from 'express-fileupload';
import rateLimit from 'express-rate-limit';
import { dbSoporte } from '../database/connection.js';
import { perfilesRouter } from '../routers/perfiles.routes.js';
import { productosRouter } from '../routers/productos.routes.js';
import { soporteRouter } from '../routers/soporte.routes.js';
import { usuariosRouter } from '../routers/usuarios.routes.js';
import { dashboardRouter } from '../routers/dashboard.routes.js';
import https from 'https';
import fs from 'fs';
const port = process.env.PORT_APP || 3000;
const  dbConnection = async() => {
    try {
      await dbSoporte.authenticate();
      await dbSoporte.sync(); //sincronizar database

      console.log("Database online");
    } catch (error) {
      console.error(error);
      throw new Error(error);
    }
  }

const routers = ({app, model}) => {
    app.use(express.static('public'));
    app.use('/perfil', perfilesRouter(  {modelPerfil: model.modelPerfil} ));
    app.use('/producto', productosRouter(  {modelProducto: model.modelProducto} ));
    app.use('/soporte', soporteRouter(  {modelSoporte: model.modelSoporte, modelDetalleSoporte: model.modelDetalleSoporte} ));
    app.use('/usuario', usuariosRouter(  {modelUsuario: model.modelUsuario} ));
    app.use('/dashboard', dashboardRouter( { modelSoporte: model.modelSoporte, modelProducto: model.modelProducto } ));
}

const middlewares = ({app}) => {
    // If running behind a proxy/load balancer (e.g., Nginx), trust X-Forwarded-* headers
    app.set('trust proxy', 1);
    const limiter = rateLimit({
        windowMs: 60 * 1000, // 1 minute
        max: 150, // Limit each IP to 150 requests per window
        standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
        legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    });
        // lectura y parseo del body
        app.use(express.json({ limit: '80mb' }));
        app.use(express.urlencoded({ extended: true, limit: '80mb' }));
        // Cors
        app.use(cors());
        // FileUpload
        app.use(
			fileUpload({
				createParentPath: true,
				limits: { fileSize: 50 * 1024 * 1024 },
				/*             useTempFiles : true,
            tempFileDir : '/tmp/'  */
			})
		);
        //RATE LIMIT
        app.use(limiter);
}

const connectionHttps = ({app}) => {
    const options = {
        key: fs.readFileSync('/etc/private/key/firmasecuador.key'),
        cert: fs.readFileSync('/etc/private/key/firmasecuador_com.crt')
    };
    const httpsServer = https.createServer(
        options,
        app
    );
    httpsServer.listen(port, () => {
        console.log('middlewares Servidor iniciado y corriendo en el puerto', port);
    });
}
export const createApp = ({model}) => {
    const app = express();
    try {
        dbConnection();
        middlewares({app})
        routers({app, model })
        // connectionHttps({app});
        app.listen(port, () => {
            console.log('middlewares Servidor iniciado y corriendo en el puerto', port);
        })
    } catch (error) {
        throw new Error(error);
    }
    

};
