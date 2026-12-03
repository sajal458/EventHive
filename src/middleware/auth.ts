import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from "../config";

import type { Role } from "../types";
import { pool } from "../DB";

const auth=(...roles : Role[])=>{
    return async(req:Request,res:Response,next:NextFunction)=>{
    const token=req.headers.authorization
    if(!token)
    {
        res.status(401).json({
            success : false,
            message : "unathorize access"
        })
    }
    const decode = jwt.verify(token as string,config.jwt_secret) as JwtPayload
    const user=await pool.query(`select * from users where id=$1`,
        [decode.user_id]

    )
    if(user.rowCount===0){
         res.status(404).json({
            success : false,
            message : "user does not exists"
        })
    }
       
    

    if(roles.length && !roles.includes(user.rows[0].role))
    {
         res.status(401).json({
            success : false,
            message : "unathorize request"
        })
    }

    req.user=decode
    next()
}
}
export default auth