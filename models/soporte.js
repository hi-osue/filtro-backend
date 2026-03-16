import { dbSoporte } from "../database/connection.js";
import { DataTypes, literal } from "sequelize";
import { detalle_soporte } from "./detalle_soporte.js";
import { usuarios } from "./usuarios.js";
import { productos } from "./productos.js";

export const soporte = dbSoporte.define('soporte', {
	soporte_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    usuario_id_fk: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
	soporte_ruc: {
        type: DataTypes.STRING(13),
        allowNull: false,
        validate: {
            notNull:{
                msg: 'El ruc es obligatorio',
            },
            // max: {
            //     args: [14],
            //     msg: 'El ruc debe tener máximo 13 caracteres'
            // }
        }
    },
	soporte_cliente_nombre: {
        type: DataTypes.STRING(250),
        allowNull: false,
        validate: {
            notNull:{
                msg: 'El nombre es obligatorio',
            },            
            len: {
                args: [0, 250],
                msg: 'El nombre debe tener máximo 250 caracteres'
            }
        }
    },
	soporte_cliente_correo: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
            notNull:{
                msg: 'El correo es obligatorio',
            },
            len: {
                args: [0, 100],
                msg: 'El correo debe tener máximo 100 caracteres'
            },
            isEmail: {
                args: true,
                msg: 'Error en el correo'
            }
        }
    },
	soporte_cliente_telefono: {
        type: DataTypes.STRING(20),
        allowNull: true,
        defaultValue: null,
        validate: {
            is: {
                args: [/^\d+$/],
                msg: 'El campo teléfono solo puede contener números'
            }
        }
    },
	soporte_fecha_incio: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW,
    },
    soporte_fecha_fin: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
        validate: {
            isDate: {
                args: true,
                msg: 'Error en la fecha de fin'
            },
        }
    },
	producto_id_fk:{
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            notNull:{
                msg: 'El producto es obligatorio',
            }
        }
    },
    soporte_asunto: {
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
    soporte_estado: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: 'ABIERTO',
        validate: {
            len: {
                args: [0, 50],
                msg: 'El estado debe tener máximo 50 caracteres'
            }
        }

    },
    soporte_mensaje: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null
    },
    soporte_link: {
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
    soporte_nombre_archivo: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null,
    },
    soporte_extension: {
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
    soporte_tipo_archivo: {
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
    soporte_tipo_cierre: {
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
    soporte_fecha_asignado: {
        type: DataTypes.DATE, 
        allowNull: true, 
        defaultValue: null, 
        validate: {
            isDate: {
                args: true,
                msg: 'Error en la fecha de asignado'
            },
        }
    }, 
    usuario_asignador: {
        type: DataTypes.INTEGER, 
        allowNull: true, 
        defaultValue: null, 
    },
    soporte_fecha_creado: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: literal('CURRENT_TIMESTAMP')
    },
    soporte_fecha_actualizado: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: literal('CURRENT_TIMESTAMP')
    }

},{
    tableName: 'soporte',
    freezeTableName: true,
    timestamps: true,
    createdAt: 'soporte_fecha_creado',
    updatedAt: 'soporte_fecha_actualizado'
}
)

soporte.hasOne(detalle_soporte, {
    foreignKey: 'soporte_id_fk',
    sourceKey: 'soporte_id',
    as: 'detalle_soporte',
    foreignKeyConstraint: false,
    constraints: false,
});

soporte.belongsTo(usuarios, {
    foreignKey: 'usuario_id_fk',
    targetKey: 'usuario_id',
    as: 'usuarios',
    constraints: false,
});

soporte.belongsTo(productos, {
    foreignKey: 'producto_id_fk',
    targetKey: 'producto_id',
    as: 'productos',
    constraints: false,
});