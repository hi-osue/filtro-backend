import { Op, fn, col, literal } from 'sequelize';

export class DashboardService {
    constructor({ modelSoporte, modelProducto }) {
        this.modelSoporte = modelSoporte;
        this.modelProducto = modelProducto;
    }

    buildWhere({ fechaInicio, fechaFin, estado, usuarioId, productoId }) {
        const where = {};
        const include = [];

        if (fechaInicio || fechaFin) {
            where.soporte_fecha_incio = {};
            if (fechaInicio) {
                where.soporte_fecha_incio[Op.gte] = new Date(`${fechaInicio}T00:00:00`);
            }
            if (fechaFin) {
                where.soporte_fecha_incio[Op.lte] = new Date(`${fechaFin}T23:59:59.999`);
            }
        }

        if (estado) {
            const estados = Array.isArray(estado) ? estado : [estado];
            const esActualizacion = estados.includes('ACTUALIZACION');
            const estadosReales = estados.filter(e => e !== 'ACTUALIZACION');

            if (esActualizacion) {
                include.push({
                    association: 'detalle_soporte',
                    attributes: [],
                    where: { detalle_soporte_tipo_cierre: 'actualizacion' },
                    required: true,
                });
            }
            if (estadosReales.length) {
                where.soporte_estado = estadosReales.length === 1
                    ? estadosReales[0]
                    : { [Op.in]: estadosReales };
            }
        }

        if (usuarioId) {
            where.usuario_id_fk = usuarioId;
        }

        if (productoId) {
            where.producto_id_fk = productoId;
        }

        return { where, include };
    }

    async getResumen(filtros = {}) {
        const built = this.buildWhere(filtros);
        const where = built.where;
        const extraInclude = built.include;
        const whereAbiertos = { ...filtros };
        whereAbiertos.fechaInicio = null;
        whereAbiertos.fechaFin = null;
        const builtAbiertos = this.buildWhere(whereAbiertos);
        const whereAbiertosObj = builtAbiertos.where;
        const extraIncludeAbiertos = builtAbiertos.include;

        const [porEstado, porProducto, topClientes, tendenciaMensual, tiposGestion] = await Promise.all([
            this.obtenerPorEstadoConAbiertosLibres(where, whereAbiertosObj, extraInclude, extraIncludeAbiertos),
            this.obtenerPorProducto(where, extraInclude),
            this.obtenerTopClientes(where, extraInclude),
            this.obtenerTendencia(where, filtros.agrupacion, extraInclude),
            this.obtenerTiposGestion(where),
        ]);

        const totales = this.calcularTotalesDesdeEstados(porEstado, tiposGestion);

        return {
            filtros: {
                fechaInicio: filtros.fechaInicio || null,
                fechaFin: filtros.fechaFin || null,
                estado: filtros.estado || null,
                usuarioId: filtros.usuarioId || null,
                productoId: filtros.productoId || null,
            },
            totales,
            porEstado,
            porProducto,
            topClientes,
            tendenciaMensual,
        };
    }

    async obtenerPorEstadoConAbiertosLibres(whereConFecha, whereSinFecha, extraInclude = [], extraIncludeAbiertos = []) {
        const rowsEnProceso = await this.modelSoporte.findAll({
            attributes: [
                ['soporte_estado', 'estado'],
                [fn('COUNT', col('soporte_id')), 'total'],
            ],
            where: { ...whereSinFecha, soporte_estado: 'ASIGNADO' },
            include: extraIncludeAbiertos,
            group: ['soporte_estado'],
            raw: true,
        });

        const rowsOtros = await this.modelSoporte.findAll({
            attributes: [
                ['soporte_estado', 'estado'],
                [fn('COUNT', col('soporte_id')), 'total'],
            ],
            where: { ...whereConFecha, soporte_estado: { [Op.in]: ['ABIERTO', 'CERRADO'] } },
            include: extraInclude,
            group: ['soporte_estado'],
            raw: true,
        });

        return [...rowsEnProceso, ...rowsOtros].map((row) => ({
            estado: row.estado,
            total: Number(row.total) || 0,
        }));
    }

    calcularTotalesDesdeEstados(porEstado = [], tiposGestion = {}) {
        const base = {
            general: 0,
            abiertos: 0,
            asignados: 0,
            cerrados: 0,
            actualizaciones: tiposGestion.actualizaciones || 0,
            ticketsComunes: tiposGestion.ticketsComunes || 0,
        };

        porEstado.forEach((item) => {
            const total = Number(item.total) || 0;
            base.general += total;
            if (item.estado === 'ABIERTO') base.general += 0; // ABIERTO no se suma a abiertos ni cerrados
            if (item.estado === 'ASIGNADO') base.abiertos += total; // En proceso = ASIGNADO
            if (item.estado === 'CERRADO') base.cerrados += total;
        });

        return base;
    }

    async obtenerPorEstado(where) {
        const rows = await this.modelSoporte.findAll({
            attributes: [
                ['soporte_estado', 'estado'],
                [fn('COUNT', col('soporte_id')), 'total'],
            ],
            where,
            group: ['soporte_estado'],
            raw: true,
        });
        return rows.map((row) => ({
            estado: row.estado,
            total: Number(row.total) || 0,
        }));
    }

    async obtenerPorProducto(where, extraInclude = []) {
        const rows = await this.modelSoporte.findAll({
            attributes: [
                [fn('COUNT', col('soporte.soporte_id')), 'total'],
            ],
            include: [
                {
                    model: this.modelProducto,
                    as: 'productos',
                    attributes: ['producto_id', 'producto_nombre'],
                },
                ...extraInclude,
            ],
            where,
            group: ['productos.producto_id'],
            raw: true,
        });
        return rows.map((row) => ({
            productoId: row['productos.producto_id'],
            productoNombre: row['productos.producto_nombre'],
            total: Number(row.total) || 0,
        }));
    }

    async obtenerTopClientes(where, extraInclude = []) {
        const rows = await this.modelSoporte.findAll({
            attributes: [
                'soporte_ruc',
                'soporte_cliente_nombre',
                [fn('COUNT', col('soporte.soporte_id')), 'total'],
            ],
            include: [{
                model: this.modelProducto,
                as: 'productos',
                attributes: ['producto_nombre'],
            }, ...extraInclude],
            where,
            group: ['soporte_ruc', 'soporte_cliente_nombre', 'productos.producto_id', 'productos.producto_nombre'],
            order: [[literal('total'), 'DESC']],
            limit: 10,
            raw: true,
            nest: true,
        });
        return rows.map((row) => ({
            ruc: row.soporte_ruc,
            cliente: row.soporte_cliente_nombre,
            producto: row.productos?.producto_nombre || 'Sin producto',
            total: Number(row.total) || 0,
        }));
    }

    async obtenerTendencia(where, agrupacion = 'month', extraInclude = []) {
        const formatos = {
            hour: '%Y-%m-%d %H:00',
            day: '%Y-%m-%d',
            week: '%x-W%v',
            month: '%Y-%m',
        };
        const formato = formatos[agrupacion] || formatos.month;
        const rows = await this.modelSoporte.findAll({
            attributes: [
                [fn('DATE_FORMAT', col('soporte_fecha_incio'), formato), 'periodo'],
                [fn('COUNT', col('soporte_id')), 'total'],
            ],
            where,
            include: extraInclude,
            group: [literal('periodo')],
            order: [[literal('periodo'), 'ASC']],
            raw: true,
        });
        return rows.map((row) => ({
            periodo: row.periodo,
            total: Number(row.total) || 0,
        }));
    }

    async obtenerTiposGestion(where) {
        const actualizaciones = await this.modelSoporte.count({
            where: {
                ...where,
                soporte_estado: 'CERRADO'
            },
            include: [{
                association: 'detalle_soporte',
                where: {
                    detalle_soporte_tipo_cierre: 'actualizacion'
                },
                required: true
            }]
        });

        const ticketsComunes = await this.modelSoporte.count({
            where: {
                ...where,
                soporte_estado: 'CERRADO'
            },
            include: [{
                association: 'detalle_soporte',
                where: {
                    [Op.or]: [
                        { detalle_soporte_tipo_cierre: null },
                        { detalle_soporte_tipo_cierre: '' },
                        { detalle_soporte_tipo_cierre: { [Op.ne]: 'actualizacion' } }
                    ]
                },
                required: true
            }]
        });

        return {
            actualizaciones: Number(actualizaciones) || 0,
            ticketsComunes: Number(ticketsComunes) || 0
        };
    }
}
