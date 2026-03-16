import { QueryTypes } from 'sequelize';
import { dbSoporte } from '../database/connection.js';

const parseDate = (value) => {
    if (!value) return undefined;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return undefined;
    const iso = date.toISOString();
    return iso.substring(0, 10);
};

export class DashboardInteractiveService {
    buildFilters(rawFilters = {}) {
        const filters = {
            fechaInicio: parseDate(rawFilters.fechaInicio),
            fechaFin: parseDate(rawFilters.fechaFin),
            productoId: rawFilters.productoId ? Number(rawFilters.productoId) : undefined,
            usuarioId: rawFilters.usuarioId ? Number(rawFilters.usuarioId) : undefined,
            estado: rawFilters.estado,
        };
        return filters;
    }

    buildWhereClause(filters) {
        let where = 'WHERE 1 = 1';
        const replacements = {};

        if (filters.fechaInicio) {
            where += ' AND DATE(s.soporte_fecha_incio) >= :fechaInicio';
            replacements.fechaInicio = filters.fechaInicio;
        }
        if (filters.fechaFin) {
            where += ' AND DATE(s.soporte_fecha_incio) <= :fechaFin';
            replacements.fechaFin = filters.fechaFin;
        }
        if (filters.productoId) {
            where += ' AND s.producto_id_fk = :productoId';
            replacements.productoId = filters.productoId;
        }
        if (filters.usuarioId) {
            where += ' AND s.usuario_id_fk = :usuarioId';
            replacements.usuarioId = filters.usuarioId;
        }
        if (filters.estado && Array.isArray(filters.estado) && filters.estado.length) {
            const estados = filters.estado.filter(Boolean);
            if (estados.length) {
                where += ` AND s.soporte_estado IN (:estado)`;
                replacements.estado = estados;
            }
        }
        return { where, replacements };
    }

    async getInteractiveDataset(rawFilters = {}) {
        const filters = this.buildFilters(rawFilters);
        const { where, replacements } = this.buildWhereClause(filters);

        const resumen = await dbSoporte.query(
            `SELECT 
                COUNT(*) AS total,
                SUM(CASE WHEN s.soporte_estado = 'ABIERTO' THEN 1 ELSE 0 END) AS abiertos,
                SUM(CASE WHEN s.soporte_estado = 'ASIGNADO' THEN 1 ELSE 0 END) AS asignados,
                SUM(CASE WHEN s.soporte_estado = 'CERRADO' THEN 1 ELSE 0 END) AS cerrados,
                COUNT(DISTINCT DATE(s.soporte_fecha_incio)) AS dias_unicos,
                COUNT(DISTINCT DATE_FORMAT(s.soporte_fecha_incio, '%Y-%m')) AS meses_unicos
            FROM soporte s
            ${where};`,
            { type: QueryTypes.SELECT, replacements }
        );

        const porProductoDia = await dbSoporte.query(
            `SELECT 
                DATE(s.soporte_fecha_incio) AS fecha,
                p.producto_id,
                p.producto_nombre,
                COUNT(*) AS total
            FROM soporte s
            LEFT JOIN productos p ON p.producto_id = s.producto_id_fk
            ${where}
            GROUP BY DATE(s.soporte_fecha_incio), p.producto_id, p.producto_nombre
            ORDER BY fecha DESC, total DESC;`,
            { type: QueryTypes.SELECT, replacements }
        );

        const porProductoMes = await dbSoporte.query(
            `SELECT 
                DATE_FORMAT(s.soporte_fecha_incio, '%Y-%m') AS periodo,
                p.producto_id,
                p.producto_nombre,
                COUNT(*) AS total
            FROM soporte s
            LEFT JOIN productos p ON p.producto_id = s.producto_id_fk
            ${where}
            GROUP BY DATE_FORMAT(s.soporte_fecha_incio, '%Y-%m'), p.producto_id, p.producto_nombre
            ORDER BY periodo ASC;`,
            { type: QueryTypes.SELECT, replacements }
        );

        const topClientes = await dbSoporte.query(
            `SELECT 
                s.soporte_ruc,
                s.soporte_cliente_nombre,
                COUNT(*) AS total
            FROM soporte s
            ${where}
            GROUP BY s.soporte_ruc, s.soporte_cliente_nombre
            ORDER BY total DESC
            LIMIT 10;`,
            { type: QueryTypes.SELECT, replacements }
        );

        const soportePorUsuario = await dbSoporte.query(
            `SELECT 
                u.usuario_id,
                u.usuario_nombre,
                u.usuario_identificacion,
                COUNT(*) AS total
            FROM soporte s
            LEFT JOIN usuarios u ON u.usuario_id = s.usuario_id_fk
            ${where}
            GROUP BY u.usuario_id, u.usuario_nombre, u.usuario_identificacion
            ORDER BY total DESC;`,
            { type: QueryTypes.SELECT, replacements }
        );

        const timelineDetalles = await dbSoporte.query(
            `SELECT 
                s.soporte_id,
                s.soporte_cliente_nombre,
                s.soporte_estado,
                p.producto_nombre,
                u.usuario_nombre AS asesor,
                d.detalle_soporte_estado,
                d.detalle_soporte_tipo_cierre,
                d.detalle_soporte_fecha_actualizado
            FROM soporte s
            LEFT JOIN productos p ON p.producto_id = s.producto_id_fk
            LEFT JOIN usuarios u ON u.usuario_id = s.usuario_id_fk
            LEFT JOIN detalle_soporte d ON d.soporte_id_fk = s.soporte_id
            ${where}
            ORDER BY s.soporte_fecha_incio DESC
            LIMIT 8;`,
            { type: QueryTypes.SELECT, replacements }
        );

        const resumenData = resumen[0] || {
            total: 0,
            abiertos: 0,
            asignados: 0,
            cerrados: 0,
            dias_unicos: 0,
            meses_unicos: 0,
        };

        const promedioDiario = resumenData.dias_unicos ? Number((resumenData.total / resumenData.dias_unicos).toFixed(2)) : resumenData.total;
        const promedioMensual = resumenData.meses_unicos ? Number((resumenData.total / resumenData.meses_unicos).toFixed(2)) : resumenData.total;

        return {
            filtros: filters,
            resumen: {
                ...resumenData,
                promedio_diario: promedioDiario,
                promedio_mensual: promedioMensual,
            },
            porProductoDia,
            porProductoMes,
            topClientes,
            soportePorUsuario,
            timelineDetalles,
        };
    }
}
