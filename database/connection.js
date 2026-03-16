import { Sequelize } from "sequelize";
import 'dotenv/config';
import { config } from "../config/config.js";
const db = config[process.env.NODE_ENV];
export const dbSoporte = new Sequelize(
    db.database,
    db.username,
    db.password,
    {
        host: db.host,
        port: db.port,
        dialect: db.dialect,
        logging: false,
        timezone: '-05:00',
        pool: {
            max: 35, //maximo número de conexiones por base de datos
            min: 0, // minimo número de conexiones por base de datos
            acquire: 600000, //The maximum time, in milliseconds, that pool will try to get connection before throwing error
            idle: 600000, //The maximum time, in milliseconds, that a connection can be idle before being released.
            evict: 600000, //The time interval, in milliseconds, after which sequelize-pool will remove idle connections.
            //maxUses: 70000 //The time interval, in milliseconds, after which sequelize-pool will remove idle connections.
        },
        dialectOptions: { connectTimeout: 600000 },
    }
);