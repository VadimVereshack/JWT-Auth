const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const express = require('express');
const app = express();
app.use(express.json());
app.use(cookieParser());

const user = {
    login: 'user',
    password: '12345678'
}
const admin = {
    login: 'admin',
    password: 'admin'
}
const secretJWT = 'code';
const jwtExpiresIn = '1 hour';
const secretInfo = 'Інформация, яку може побачити будь який авторизований користувач';
const adminSecretInfo = 'Інформация, яку може побачити лише адміністратор';
 

function authMiddleware(req, res, next){
    const token = req.cookies;
    if(!token || !token.token) return res.sendStatus(400);

    let payload;
    try{
        payload = jwt.verify(token.token, secretJWT);
    } catch(err){
        return res.sendStatus(401);
    };
    
    req.login = payload.login;
    next();
};


function getToken(payload){
    return jwt.sign(payload, secretJWT, { expiresIn: jwtExpiresIn});
}


app.get('/info', authMiddleware, (req, res)=>{
    if(req.login == user.login || req.login == admin.login) return res.json({info: secretInfo});
    res.sendStatus(403);
});


app.get('/adminInfo', authMiddleware, (req, res)=>{
    if(req.login == admin.login) return res.json({info: adminSecretInfo});
    res.sendStatus(403);
});


app.post('/auth', (req, res)=>{
    const {login, password} = req.body;
    if(!login || !password) return res.sendStatus(400);

    if(login == user.login && 
       password == user.password) return res.json({token: getToken({login})});
    
    if(login == admin.login && 
       password == admin.password) return res.json({token: getToken({login})});

    res.sendStatus(401);
});


app.listen(3000, ()=>{
    console.log('Server started...\nPort: 3000');
});