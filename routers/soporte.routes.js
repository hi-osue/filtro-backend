import { Router } from 'express'
import { SoporteService } from '../services/soporte.service.js'
import { SoporteController } from '../controllers/soporte.controller.js'
import { DetalleSoporteService } from '../services/detalle_soporte.service.js'
import { validarJWT } from '../middlewares/validar-jwt.js'



export const soporteRouter = ({modelSoporte, modelDetalleSoporte} ) => {
  //Dependencias
  const soporteService = new SoporteService({modelSoporte})
  const detalleSoporteService = new DetalleSoporteService({modelDetalleSoporte})
  const soporteController = new SoporteController({ soporteService, detalleSoporteService })
  const route = Router()
  

  route.get('/consulta-sri/:numero', soporteController.consultarSri)
  route.get('/:id', validarJWT,  soporteController.getSoporte)
  route.get('/', validarJWT, soporteController.getSoportes)
  route.post('/', soporteController.postSoporte)
  route.post('/cliente/doc', soporteController.postDocumentosCliente)
  route.post('/asesor/doc', validarJWT, soporteController.postDocumentosAsesor)
  route.post('/correo', validarJWT, soporteController.postEnviarCorreoSoporteAmelia);
  route.get('/descargaCli/:id', soporteController.downloadDocumento);
  route.get('/descargaAse/:id', soporteController.downloadDocumentoAsesor);

  return route
}