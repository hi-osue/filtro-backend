import { Router } from 'express'
import {  UsuariosController,  } from '../controllers/usuarios.controller.js';
import { UsuariosService } from '../services/usuarios.service.js';
import { validarJWT } from '../middlewares/validar-jwt.js';

export const usuariosRouter = ({modelUsuario} ) => {
  //Dependencias
  const usuariosService = new UsuariosService({modelUsuario})
  const usuariosController = new UsuariosController({ usuariosService })
  const route = Router()
  

//   route.get('/:id', usuariosController.getUsuarios)
  route.get('/', validarJWT,  usuariosController.getUsuarios)
  route.post('/login', usuariosController.postLogin)

  return route
}