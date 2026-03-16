import { request,response } from "express";
import jwt from 'jsonwebtoken';
export const validarJWT = async (req = request, res = response, next) => {
    try {
        const token = req.header('x-token');
        if (token == null) return res.sendStatus(401);
        jwt.verify(token, process.env.TOKEN_SECRET, (err, userData) => {
            if (err) {
                res.status(401);
                return res.send(err);
            }
            req.params.userData = userData;
            next();
        });
    } catch (error) {
        console.log(error);
		res.status(401).json({
			msg: 'Token no válido',
		});
    }

};