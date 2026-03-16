import { Router } from 'express'
import { PerfilesController } from '../controllers/perfiles.controller.js'
import { PerfilesService } from '../services/perfiles.service.js';


export const perfilesRouter = ({modelPerfil} ) => {
  //Dependencias
  const perfilesService = new PerfilesService({modelPerfil})
  const perfilesController = new PerfilesController({ perfilesService })
  const route = Router()
  

  route.get('/:id', perfilesController.getPerfil)

  return route
}