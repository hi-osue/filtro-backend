import jwt from 'jsonwebtoken';
export const generateAccessToken = (payload) => {
    //duracion del token 5 min
    return jwt.sign(payload, process.env.TOKEN_SECRET, { expiresIn: '12h' });
}
