import { dbSoporte } from "../database/connection.js";
import { DataTypes, literal } from "sequelize";

export const detalle_soporte = dbSoporte.define('detalle_soporte', {
    detalle_soporte_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    soporte_id_fk: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            notNull:{
                msg: 'El id del soporte es obligatorio',
            }
        }
    },
    detalle_soporte_asunto: {
        type: DataTypes.STRING(250),
        allowNull: false,
        validate: {
            notNull:{
                msg: 'El asunto es obligatorio',
            },
            len: {
                args: [0, 250],
                msg: 'El asunto debe tener máximo 250 caracteres'
            }
        }
    },
    detalle_soporte_estado: {
        type: DataTypes.STRING(50), 
        allowNull: true, 
        defaultValue: null,
        validate: {
            len: {
                args: [0, 50],
                msg: 'El estado debe tener máximo 50 caracteres'
            }
        }
    },
    detalle_soporte_mensaje: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null
    },
    detalle_soporte_link: {
        type: DataTypes.STRING(1000),
        allowNull: true,
        defaultValue: null,
        validate: {
            len: {
                args: [0, 1000],
                msg: 'El link debe tener máximo 1000 caracteres'
            }
        }
    },
    detalle_soporte_nombre_archivo: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null
    },
    detalle_soporte_extension: {
        type: DataTypes.STRING(20),
        allowNull: true,
        defaultValue: null,
        validate: {
            len: {
                args: [0, 20],
                msg: 'La extension debe tener máximo 20 caracteres'
            }
        }
    },
    detalle_soporte_tipo_archivo: {
        type: DataTypes.STRING(100), 
        allowNull: true, 
        defaultValue: null,
        validate: {
            len: {
                args: [0, 100],
                msg: 'El tipo de archivo debe tener máximo 100 caracteres'
            }
        }
    }, 
    detalle_soporte_tipo_cierre: {
        type: DataTypes.STRING(100), 
        allowNull: true, 
        defaultValue: null,
        validate: {
            len: {
                args: [0, 100],
                msg: 'El tipo de cierre debe tener máximo 100 caracteres'
            }
        }   
    },
    detalle_soporte_fecha_creado: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: literal('CURRENT_TIMESTAMP')
    },
    detalle_soporte_fecha_actualizado: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: literal('CURRENT_TIMESTAMP')
    }
},{
    tableName: 'detalle_soporte',
    freezeTableName: true,
    timestamps: true,
    createdAt: 'detalle_soporte_fecha_creado',
    updatedAt: 'detalle_soporte_fecha_actualizado'
})  
