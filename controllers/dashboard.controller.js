import { request, response } from 'express';

export class DashboardController {
    constructor({ dashboardService }) {
        this.dashboardService = dashboardService;
    }

    getResumen = async (req = request, res = response) => {
        try {
            const { fechaInicio, fechaFin, usuarioId, productoId, agrupacion } = req.query;
            let { estado } = req.query;
            if (estado && !Array.isArray(estado)) {
                estado = [estado];
            }

            const data = await this.dashboardService.getResumen({
                fechaInicio,
                fechaFin,
                usuarioId,
                productoId,
                estado,
                agrupacion,
            });

            return res.status(200).json(data);
        } catch (error) {
            console.error('DashboardController.getResumen', error);
            return res.status(500).json({
                message: 'No se pudo obtener el resumen del dashboard',
                detail: error?.message || 'Error inesperado',
            });
        }
    };

    setInteractiveService(service) {
        this.dashboardInteractiveService = service;
    }

    getInteractiveResumen = async (req = request, res = response) => {
        try {
            if (!this.dashboardInteractiveService) {
                return res.status(500).json({ message: 'Servicio de dashboard interactivo no configurado' });
            }
            const { fechaInicio, fechaFin, productoId, usuarioId } = req.query;
            let { estado } = req.query;
            if (estado && !Array.isArray(estado)) {
                estado = [estado];
            }
            const data = await this.dashboardInteractiveService.getInteractiveDataset({
                fechaInicio,
                fechaFin,
                productoId,
                usuarioId,
                estado,
            });
            return res.status(200).json(data);
        } catch (error) {
            console.error('DashboardController.getInteractiveResumen', error);
            return res.status(500).json({
                message: 'No se pudo obtener el dashboard interactivo',
                detail: error?.message || 'Error inesperado',
            });
        }
    };
}
