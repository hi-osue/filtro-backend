import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller.js';
import { DashboardService } from '../services/dashboard.service.js';
import { DashboardInteractiveService } from '../services/dashboard_interactive.service.js';
import { validarJWT } from '../middlewares/validar-jwt.js';

export const dashboardRouter = ({ modelSoporte, modelProducto }) => {
    const dashboardService = new DashboardService({ modelSoporte, modelProducto });
    const dashboardInteractiveService = new DashboardInteractiveService();
    const dashboardController = new DashboardController({ dashboardService });
    if (dashboardController.setInteractiveService) {
        dashboardController.setInteractiveService(dashboardInteractiveService);
    }
    const route = Router();

    route.get('/resumen', validarJWT, dashboardController.getResumen);
    if (dashboardController.getInteractiveResumen) {
        route.get('/interactive', validarJWT, dashboardController.getInteractiveResumen);
    }

    return route;
};
