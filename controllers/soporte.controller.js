import { request, response } from "express"
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv/config';
import path from 'path';
import fs from 'fs';
import { detalle_soporte } from "../models/detalle_soporte.js";
import { usuarios } from "../models/usuarios.js";
import { productos } from "../models/productos.js";
import { Stream } from "stream";
import { Op } from "sequelize";
import { htmlCorreo, correoInfoAsesorTicket } from '../utils/correos.utils.js';
import nodemailer from 'nodemailer';
import fetch from 'node-fetch';

// Endpoints configurables para consulta de RUC/Cédula
const RUC_API_URL = process.env.API_RUC_URL || 'https://apiruc.socket-studio.com/api/ruc/consulta/';
const RUC_API_TOKEN = process.env.API_RUC_TOKEN || '';
const CEDULA_API_URL = process.env.API_CEDULA_URL || 'https://apicedula.socket-studio.com/consulta-cedula/consulta/';
const CEDULA_API_TOKEN = process.env.API_CEDULA_TOKEN || '';

const resolveBearerToken = (envToken = '', req = null, headerKey = 'authorization') => {
    if (envToken) return envToken;
    if (req && req.headers && req.headers[headerKey]) {
        return String(req.headers[headerKey]).replace(/^Bearer\s+/i, '').trim();
    }
    return '';
};

const fetchJsonWithBearer = async (url = '', token = '') => {
    if (!token) {
        throw new Error('Token no configurado para la consulta. Defina API_RUC_TOKEN o API_CEDULA_TOKEN o envíelo en Authorization.');
    }

    const urlObj = new URL(url);
    if (!urlObj.searchParams.has('Bearer')) {
        urlObj.searchParams.set('Bearer', token);
    }

    const resp = await fetch(urlObj.toString(), {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!resp.ok) {
        const text = await resp.text();
        throw new Error(`Error ${resp.status}: ${text || resp.statusText}`);
    }

    return resp.json();
};

const resolvePrivatePath = (incomingPath = '', fallbackSegments = []) => {
    if (incomingPath && fs.existsSync(incomingPath)) {
        return incomingPath;
    }

    if (fallbackSegments.length) {
        const fallbackPath = path.join(process.cwd(), ...fallbackSegments);
        if (fs.existsSync(fallbackPath)) {
            return fallbackPath;
        }
    }

    if (incomingPath && incomingPath.includes('private')) {
        const [, relativePart] = incomingPath.split('private');
        if (relativePart) {
            const sanitized = relativePart.replace(/^[\/]+/, '');
            const candidate = path.join(process.cwd(), 'private', sanitized);
            if (fs.existsSync(candidate)) {
                return candidate;
            }
        }
    }

    return null;
};

const sanitizePlainText = (text = '') => {
    return String(text || '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
};

const isCoherentMessage = (text = '') => {
    const plain = sanitizePlainText(text);
    if (plain.length < 20) return false;

    const words = plain.split(' ').filter(Boolean);
    const longWords = words.filter((w) => w.replace(/[^a-záéíóúüñ0-9]/gi, '').length >= 3);
    if (longWords.length < 3) return false;

    const keywords = longWords.map((w) => w.toLowerCase());
    const distinct = new Set(keywords);
    if (distinct.size < 3) return false;

    const vowels = (plain.match(/[aeiouáéíóúü]/gi) || []).length;
    if (vowels < plain.length / 5) return false;

    const banned = ['hola', 'ok', 'test', 'prueba', 'asdf', 'sadaj', 'visitar'];
    if (banned.includes(plain.toLowerCase())) return false;

    const compact = plain.replace(/\s+/g, '');
    if (/^(.)\1{6,}$/.test(compact.toLowerCase())) return false;

    return true;
};
export class SoporteController {

    constructor({ soporteService, detalleSoporteService }) {
        this.soporteService = soporteService
        this.detalleSoporteService = detalleSoporteService
    }

    getSoporte = async (req = request, res = response) => {
        try {
            const { id } = req.params;
            const data = await this.soporteService.getById(
                [
                    "soporte_id",
                    "usuario_id_fk",
                    "soporte_ruc",
                    "soporte_cliente_nombre",
                    "soporte_cliente_correo",
                    "soporte_cliente_telefono",
                    "soporte_fecha_incio",
                    "soporte_fecha_fin",
                    "producto_id_fk",
                    "soporte_asunto",
                    "soporte_estado",
                    "soporte_mensaje",
                    "soporte_link",
                    "soporte_nombre_archivo",
                    "soporte_extension",
                    "soporte_tipo_archivo",
                    "soporte_tipo_cierre",
                    "soporte_fecha_asignado",
                ], { soporte_id: id }, [
                {
                    model: detalle_soporte,
                    as: 'detalle_soporte',
                    attributes: [
                        "detalle_soporte_id",
                        "soporte_id_fk",
                        "detalle_soporte_asunto",
                        "detalle_soporte_estado",
                        "detalle_soporte_mensaje",
                        "detalle_soporte_link",
                        "detalle_soporte_nombre_archivo",
                        "detalle_soporte_extension",
                        "detalle_soporte_tipo_archivo",
                        "detalle_soporte_tipo_cierre",
                    ]
                },
                {
                    model: usuarios,
                    as: 'usuarios',
                    attributes: [
                        "usuario_id",
                        "usuario_nombre",
                        "usuario_identificacion",
                        "usuario_correo",
                        "usuario_telefono",
                        "usuario_activo",
                    ]
                },
                {
                    model: productos,
                    as: 'productos',
                    attributes: [
                        "producto_id",
                        "producto_nombre",
                        "producto_activo",
                    ]
                }
            ], false);
            return res.status(200).json(data);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: error });
        }

    }

    getSoportes = async (req = request, res = response) => {
    console.log('query params', req.query);
    let { estado, nombre, producto, asunto, fechaDesde, fechaHasta, fechaTipo, tipoGestion } = req.query
    try {
        // Validar formato de fechas YYYY-MM-DD
        const esFechaValida = (str) => /^\d{4}-\d{2}-\d{2}$/.test(String(str || ''));
        const fechaDesdeOk = esFechaValida(fechaDesde) ? String(fechaDesde) : null;
        const fechaHastaOk = esFechaValida(fechaHasta) ? String(fechaHasta) : null;

        // Construir Date objects con timezone explícito -05:00 para comparaciones JS
        const fechaDesdeDate = fechaDesdeOk ? new Date(`${fechaDesdeOk}T00:00:00-05:00`) : null;
        const fechaHastaDate = fechaHastaOk ? new Date(`${fechaHastaOk}T23:59:59.999-05:00`) : null;

        // Función auxiliar para verificar si una fecha cae dentro del rango
        const cumpleRango = (fechaEvaluar) => {
            if (!fechaEvaluar) return false;
            const fecha = new Date(fechaEvaluar).getTime();
            if (Number.isNaN(fecha)) return false;
            if (fechaDesdeDate && fecha < fechaDesdeDate.getTime()) return false;
            if (fechaHastaDate && fecha > fechaHastaDate.getTime()) return false;
            return true;
        };

        // Si estado no es array, convertirlo en array para usar Op.in
        if (!Array.isArray(estado) && estado !== '') estado = [estado]

        // Construir condiciones base del WHERE
        const conditions = [
            {
                // Filtrar por estado(s) del ticket
                soporte_estado: estado !== '' ? { [Op.in]: [...estado] } : { [Op.ne]: '' },
            },
            // Filtro por nombre de cliente o RUC (búsqueda parcial)
            nombre ? {
                [Op.or]: [
                    { soporte_ruc: { [Op.like]: `%${nombre}%` } },
                    { soporte_cliente_nombre: { [Op.like]: `%${nombre}%` } }
                ]
            } : {},
            // Filtro exacto por RUC — usado para autocompletar datos del cliente en el formulario
            req.query.ruc ? { soporte_ruc: req.query.ruc } : {}
        ];

        // Filtro por producto
        if (producto) {
            conditions.push({ producto_id_fk: producto });
        }

        // Filtro por tipo de asunto del ticket principal
        if (asunto) {
            conditions.push({ soporte_asunto: asunto });
        }

        // Filtro por rango de fechas de creación del ticket
        if ((fechaDesdeOk || fechaHastaOk) && fechaTipo !== 'contestado') {
            const fechaCondition = {};
            if (fechaDesdeOk) {
                fechaCondition[Op.gte] = fechaDesdeOk + ' 00:00:00';
            }
            if (fechaHastaOk) {
                fechaCondition[Op.lte] = fechaHastaOk + ' 23:59:59';
            }
            conditions.push({ soporte_fecha_incio: fechaCondition });
        }

        // Combinar todas las condiciones con AND
        const where = {
            [Op.and]: conditions
        }

        // Includes base: usuarios y productos
        const include = [
            {
                model: usuarios,
                as: 'usuarios',
                attributes: [
                    "usuario_id",
                    "usuario_nombre",
                    "usuario_identificacion",
                    "usuario_correo",
                    "usuario_telefono",
                    "usuario_activo",
                ]
            },
            {
                model: productos,
                as: 'productos',
                attributes: [
                    "producto_id",
                    "producto_nombre",
                    "producto_activo",
                ]
            }
        ];

        if (fechaTipo === 'contestado') {
            const detalleInclude = {
                model: detalle_soporte,
                as: 'detalle_soporte',
                attributes: [
                    "detalle_soporte_id",
                    "detalle_soporte_asunto",
                    "detalle_soporte_fecha_creado",
                    "detalle_soporte_fecha_actualizado",
                    "detalle_soporte_tipo_cierre",
                ],
                required: false,
            };

            // Filtro por tipo de gestión
            if (tipoGestion === 'actualizacion') {
                detalleInclude.where = {
                    detalle_soporte_tipo_cierre: 'actualizacion'
                };
                detalleInclude.required = true;
            } else if (tipoGestion === 'soporte') {
                detalleInclude.where = {
                    [Op.or]: [
                        { detalle_soporte_tipo_cierre: null },
                        { detalle_soporte_tipo_cierre: '' },
                        { detalle_soporte_tipo_cierre: { [Op.ne]: 'actualizacion' } }
                    ]
                };
                detalleInclude.required = true;
            }

            // Filtro por asunto del detalle (stec = Soporte Operativo, admi = Soporte Administrativo)
            // Va FUERA del if/else de tipoGestion para que aplique siempre
            if (req.query.detalleAsunto) {
                detalleInclude.where = {
                    ...(detalleInclude.where || {}),
                    detalle_soporte_asunto: req.query.detalleAsunto
                };
                detalleInclude.required = true;
            }

            include.push(detalleInclude);

        } else {
            // Incluir detalle_soporte siempre para mostrar tipo de gestión
            const detalleInclude = {
                model: detalle_soporte,
                as: 'detalle_soporte',
                attributes: [
                    "detalle_soporte_id",
                    "detalle_soporte_asunto",
                    "detalle_soporte_tipo_cierre",
                ],
                required: false,
            };

            // Filtro por tipo de gestión
            if (tipoGestion === 'actualizacion') {
                detalleInclude.where = {
                    detalle_soporte_tipo_cierre: 'actualizacion'
                };
                detalleInclude.required = true;
            } else if (tipoGestion === 'soporte') {
                detalleInclude.where = {
                    [Op.or]: [
                        { detalle_soporte_tipo_cierre: null },
                        { detalle_soporte_tipo_cierre: '' },
                        { detalle_soporte_tipo_cierre: { [Op.ne]: 'actualizacion' } }
                    ]
                };
                detalleInclude.required = true;
            }

            // Filtro por asunto del detalle (stec = Soporte Operativo, admi = Soporte Administrativo)
            // Va FUERA del if/else de tipoGestion para que aplique siempre
            if (req.query.detalleAsunto) {
                detalleInclude.where = {
                    ...(detalleInclude.where || {}),
                    detalle_soporte_asunto: req.query.detalleAsunto
                };
                detalleInclude.required = true;
            }

            include.push(detalleInclude);
        }

        let data = await this.soporteService.getAll(
            [
                "soporte_id",
                "usuario_id_fk",
                "soporte_ruc",
                "soporte_cliente_nombre",
                "soporte_cliente_correo",
                "soporte_cliente_telefono",
                "soporte_fecha_incio",
                "soporte_fecha_fin",
                "producto_id_fk",
                "soporte_asunto",
                "soporte_estado",
                "soporte_mensaje",
                "soporte_link",
                "soporte_nombre_archivo",
                "soporte_extension",
                "soporte_tipo_archivo",
                "soporte_tipo_cierre",
                "soporte_fecha_asignado",
            ],
            where,
            include
        );

        // Post-filtro JS para modo 'contestado' (filtra por fecha de respuesta del asesor)
        if ((fechaDesdeOk || fechaHastaOk) && fechaTipo === 'contestado') {
            data = (data || []).filter((item) => {
                const det = item?.detalle_soporte || item?.dataValues?.detalle_soporte;
                const fechaRespuesta = det?.detalle_soporte_fecha_actualizado
                    || det?.detalle_soporte_fecha_creado
                    || item?.soporte_fecha_fin;

                return cumpleRango(fechaRespuesta);
            });
        }

        return res.status(200).json(data);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error });
    }
}

    postSoporte = async (req = request, res = response) => {
        try {
            const body = req.body;

            const principal = body?.soporte_mensaje || '';
            if (!isCoherentMessage(principal)) {
                return res.status(400).json({ message: 'Describe el problema con más detalle (mínimo 20 caracteres y varias palabras).' });
            }

            if (body?.detalle_soporte?.detalle_soporte_mensaje && !isCoherentMessage(body.detalle_soporte.detalle_soporte_mensaje)) {
                return res.status(400).json({ message: 'El detalle del ticket debe describir el problema con más detalle.' });
            }

            const data = await this.soporteService.upsert(body);
            if (body.detalle_soporte) {
                body.detalle_soporte.soporte_id_fk = data.soporte_id;
                data.detalle_soporte = await this.detalleSoporteService.upsert(body.detalle_soporte);
            }
            return res.status(200).json(data);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: error });
        }
    }

    postDocumentosCliente = async (req = request, res = response) => {
        const { soporte_id } = req.query;
        const newName = uuidv4();
        try {

            const __filename = new URL(import.meta.url);
            const __dirname = path.dirname(__filename.pathname.replace(/^\/([A-Za-z]:)/, '$1'));

            // Si deseas la ruta del directorio raíz del proyecto
            const pathAmelia = path.relative(__dirname, '.');

            if (req.files == undefined || req.files == null) {
                return res.status(500).send(`You must upload a file.`);
            }
            if (req.files?.current == undefined || req.files?.current == null) {
                return res.status(500).send(`You must upload a file.`);
            }

            const datos = await this.soporteService.getById(
                [
                    "soporte_id",
                    "soporte_ruc",
                    "soporte_nombre_archivo",
                    "soporte_extension",
                    "soporte_tipo_archivo",
                    "usuario_id_fk",
                    "soporte_cliente_nombre",
                    "soporte_cliente_correo",
                    "producto_id_fk",
                    "soporte_asunto"
                ], { soporte_id: soporte_id }, []);

            const adjunto = req.files.current;
            const currentName = adjunto.name.split('.');
            const extension = currentName[currentName.length - 1];
            const pathSoporte = path.join(pathAmelia, 'private/docSoporte/cliente', datos.soporte_ruc, datos.soporte_id.toString());
            if (!fs.existsSync(pathSoporte)) fs.mkdirSync(pathSoporte, { recursive: true });
            const fullName = path.resolve(pathSoporte + '/' + newName + '.' + extension);
            adjunto.mv(fullName);
            /*     datos.SPT_DOCUMENTO = req.files.current.data */
            datos.soporte_extension = req.files.current.name.split('.').pop();
            datos.soporte_tipo_archivo = req.files.current.mimetype;
            datos.soporte_nombre_archivo = fullName;
            const update = await this.soporteService.upsert(datos);
            return res.status(200).json(update);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: error });
        }

    }

    postDocumentosAsesor = async (req = request, res = response) => {
        const { soporte_id } = req.query;
        const newName = uuidv4();
        try {
            if (!req.files || !req.files.current) {
                return res.status(500).send(`You must upload a file.`);
            }

            // Obtenemos datos necesarios: Identificación del usuario (asesor) y RUC del soporte
            const datos = await this.soporteService.getById(
                ["soporte_id", "usuario_id_fk", "soporte_ruc"],
                { soporte_id: soporte_id },
                [
                    {
                        model: detalle_soporte,
                        as: 'detalle_soporte',
                        attributes: ["detalle_soporte_id", "soporte_id_fk"], // Traemos lo básico
                    },
                    {
                        model: usuarios,
                        as: 'usuarios',
                        attributes: ["usuario_identificacion"], // IMPORTANTE: La cédula del asesor
                    },
                ], false);

            // Validamos que exista el detalle y el usuario
            if (!datos.detalle_soporte || !datos.usuarios) {
                return res.status(404).json({ message: "No se encontraron datos del ticket o asesor." });
            }

            const detalle = datos.detalle_soporte.get({ plain: true });
            const adjunto = req.files.current;
            const currentName = adjunto.name.split('.');
            const extension = currentName[currentName.length - 1];

            // --- CORRECCIÓN CLAVE ---
            // Construimos la ruta: private/docSoporte/asesor/CEDULA/RUC/ID_TICKET
            // Usamos process.cwd() para que funcione en Windows y Linux
            const pathSoporte = path.join(
                process.cwd(),
                'private', 'docSoporte', 'asesor',
                datos.usuarios.usuario_identificacion, // Carpeta 1 (Cédula)
                datos.soporte_ruc,                     // Carpeta 2 (RUC)
                datos.soporte_id.toString()            // Carpeta 3 (ID Ticket)
            );

            // Creamos las carpetas si no existen
            if (!fs.existsSync(pathSoporte)) {
                fs.mkdirSync(pathSoporte, { recursive: true });
            }

            const fullName = path.join(pathSoporte, newName + '.' + extension);

            // Guardamos el archivo físico
            await adjunto.mv(fullName);

            // Guardamos la ruta en la BD
            detalle.detalle_soporte_extension = extension;
            detalle.detalle_soporte_tipo_archivo = adjunto.mimetype;
            detalle.detalle_soporte_nombre_archivo = fullName;

            const update = await this.detalleSoporteService.upsert(detalle);
            return res.status(200).json(update);

        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: error });
        }
    }


    downloadDocumento = async (req = request, res = response) => {
        const { id } = req.params;

        try {

            const file = await this.soporteService.getById(
                [
                    "soporte_ruc",
                    "soporte_nombre_archivo",
                    "soporte_extension",
                    "soporte_tipo_archivo",
                ], { soporte_id: id });

            const fileNameOnly = path.basename(file?.soporte_nombre_archivo || '');
            const fallbackSegments = ['private', 'docSoporte', 'cliente', file.soporte_ruc, id.toString(), fileNameOnly];
            const localPath = resolvePrivatePath(file?.soporte_nombre_archivo, fallbackSegments);

            if (!localPath) {
                return res.status(404).json({ msg: 'El archivo físico no existe en este servidor/pc.' });
            }

            const fileContents = fs.readFileSync(localPath);
            let readStream = new Stream.PassThrough();
            readStream.end(fileContents);

            res.set('Content-disposition', `attachment; filename=Adjunto-${file.soporte_ruc}.${file.soporte_extension}`);
            res.set('Content-Type', file.soporte_extension);

            readStream.pipe(res);
        } catch (error) {
            console.error('Error:', error);
            return res.status(500).json({ msg: 'Ocurrió un error, contactese con el proveedor', error });
        }
    };

    downloadDocumentoAsesor = async (req = request, res = response) => {
        const { id } = req.params; // ID del soporte (o detalle, según tu ruta)

        try {
            // Obtenemos la ruta guardada en la BD
            const file = await this.detalleSoporteService.getById(
                [
                    "detalle_soporte_nombre_archivo", // Esto traerá "/var/www/..." en archivos viejos
                    "detalle_soporte_extension",
                    "detalle_soporte_tipo_archivo",
                ], { soporte_id_fk: id }); // Asegúrate que la búsqueda sea correcta por FK

            if (!file || !file.detalle_soporte_nombre_archivo) {
                return res.status(404).json({ msg: 'No hay archivo adjunto en este registro.' });
            }

            // --- CORRECCIÓN CLAVE ---
            // Usamos la función inteligente para resolver la ruta en Windows o Linux
            const localPath = resolvePrivatePath(file.detalle_soporte_nombre_archivo);

            if (!localPath) {
                // Si entra aquí, es que NO tienes la carpeta creada en tu PC
                return res.status(404).json({ msg: 'El archivo físico no existe en este servidor/pc.' });
            }

            const fileContents = fs.readFileSync(localPath);
            let readStream = new Stream.PassThrough();
            readStream.end(fileContents);

            res.set('Content-disposition', `attachment; filename=Adjunto-Soporte.${file.detalle_soporte_extension}`);
            res.set('Content-Type', file.detalle_soporte_extension);

            readStream.pipe(res);
        } catch (error) {
            console.error('Error:', error);
            return res.status(500).json({ msg: 'Ocurrió un error al descargar', error });
        }
    };

    postEnviarCorreoSoporteAmelia = async (req = request, res = response) => {
        const { id, eid, cid, pid } = req.params;
        const body = req.body;
        const { soporte_id } = req.query;
        try {
            const datos = await this.soporteService.getById(
                [
                    "soporte_id",
                    "usuario_id_fk",
                    "soporte_ruc",
                    "soporte_cliente_nombre",
                    "soporte_cliente_correo",
                    "soporte_cliente_telefono",
                    "soporte_fecha_incio",
                    "soporte_fecha_fin",
                    "producto_id_fk",
                    "soporte_asunto",
                    "soporte_estado",
                    "soporte_mensaje",
                    "soporte_link",
                    "soporte_nombre_archivo",
                    "soporte_extension",
                    "soporte_tipo_archivo",
                    "soporte_tipo_cierre",
                    "soporte_fecha_asignado",
                ], { soporte_id: soporte_id }, [
                {
                    model: detalle_soporte,
                    as: 'detalle_soporte',
                    attributes: [
                        "detalle_soporte_id",
                        "soporte_id_fk",
                        "detalle_soporte_asunto",
                        "detalle_soporte_estado",
                        "detalle_soporte_mensaje",
                        "detalle_soporte_link",
                        "detalle_soporte_nombre_archivo",
                        "detalle_soporte_extension",
                        "detalle_soporte_tipo_archivo",
                        "detalle_soporte_tipo_cierre",
                    ],
                },
                {
                    model: usuarios,
                    as: 'usuarios',
                    attributes: [
                        "usuario_id",
                        "usuario_nombre",
                        "usuario_identificacion",
                        "usuario_correo",
                        "usuario_telefono",
                        "usuario_activo",
                    ],
                },
            ], false);
            const transporter = nodemailer.createTransport({
                host: process.env.HOST_MAIL,
                port: process.env.PORT_MAIL,
                secure: true,
                auth: {
                    user: process.env.USER_MAIL,
                    pass: process.env.PASSWORD_MAIL,
                },
            });

            if (body.correo) {
                datos.soporte_cliente_correo = body.correo;
            }

            const correoMensaje = htmlCorreo(datos);
            const correoMensajeAsesor = correoInfoAsesorTicket(datos);

            let attachmentPath = datos.detalle_soporte?.detalle_soporte_nombre_archivo || '';
            if (attachmentPath) {
                const fileNameOnly = path.basename(attachmentPath);
                const fallbackSegments = [
                    'private',
                    'docSoporte',
                    'asesor',
                    datos.usuarios?.usuario_identificacion || '',
                    datos.soporte_ruc,
                    datos.soporte_id.toString(),
                    fileNameOnly,
                ];
                attachmentPath = resolvePrivatePath(attachmentPath, fallbackSegments) || '';
            }


            const mailOptions = {
                from: `${process.env.NOMBRE_EMPRESA} ${process.env.USER_MAIL}`,
                to: datos.soporte_cliente_correo,
                subject: `Respuesta Ticket`,
                html: correoMensaje,
                attachments: attachmentPath ? [
                    {
                        filename: `Adjunto-Soporte.${datos.detalle_soporte.detalle_soporte_extension}`,
                        path: attachmentPath,
                    },
                ] : [],
            };
            transporter.sendMail(mailOptions, function (error, info) {
                if (error) {
                    console.error('Error:', error);
                    return res.status(500).json({ response: error });
                } else {
                    const mailOptionsAsesor = {
                        from: `${process.env.NOMBRE_EMPRESA} ${process.env.USER_MAIL}`,
                        to: datos.usuarios.usuario_correo,
                        subject: `Ticket enviado`,
                        html: correoMensajeAsesor,
                    };
                    transporter.sendMail(mailOptionsAsesor, function (error, info) {
                        if (error) {
                            return res.status(500).json({ response: error });
                        } else {
                            return res.status(200).json({ response: 'enviado' });
                        }
                    });
                }
            });

        } catch (error) {
            console.error('Error:', error);
            return res.status(500).json({ msg: 'Ocurrió un error, contactese con el proveedor', error });
        }
    };

    consultarSri = async (req = request, res = response) => {
        const numero = (req.params.numero || '').trim();

        if (!numero) {
            return res.status(400).json({ message: 'Número de identificación requerido.' });
        }
        if (!/^\d{10,13}$/.test(numero)) {
            return res.status(400).json({ message: 'Formato inválido. Use 10 o 13 dígitos numéricos.' });
        }

        const errores = [];
        const tokenRuc = resolveBearerToken(RUC_API_TOKEN, req, 'authorization');
        const tokenCed = resolveBearerToken(CEDULA_API_TOKEN, req, 'authorization');

        if (numero.length === 13) {
            try {
                const dataRuc = await fetchJsonWithBearer(`${RUC_API_URL}${numero}`, tokenRuc);
                return res.status(200).json(dataRuc);
            } catch (error) {
                errores.push(`RUC: ${error.message}`);
            }
        }

        try {
            const dataCedula = await fetchJsonWithBearer(`${CEDULA_API_URL}${numero}`, tokenCed);
            return res.status(200).json(dataCedula);
        } catch (error) {
            errores.push(`Cédula: ${error.message}`);
        }

        return res.status(503).json({ message: 'Servicio SRI no disponible. Intente más tarde.', errores });
    };


}