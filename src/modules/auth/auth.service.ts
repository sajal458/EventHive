import bcrypt from 'bcrypt'
import { pool } from '../../DB';
import type { Iuser } from './auth.interface';
import jwt from 'jsonwebtoken'
import config from '../../config';
import  { type SignOptions } from "jsonwebtoken";
const createUserInDb=async(payload : Iuser)=>{
        const {name,email,password,role}=payload
        const hashPassword = await bcrypt.hash(password, 10)
        const existingUser = await pool.query(
       `select id from users where email = $1`,
        [email]
  );
  if(existingUser.rowCount && existingUser.rowCount > 0) {
    return { statusCode: 409, message: "Email already registered" };
  }
        const result = await pool.query(`
          insert into users(name,email,password,role) values
        ($1,$2,$3,coalesce($4,'attendee')) returning *
          `,[name,email,hashPassword,role])
      delete result.rows[0].password;
          return { statusCode: 201, data: result.rows[0] };
}


const loginUser=async(payload :{email:string,password:string})=>{
  const {email,password}=payload
  const user=await pool.query(`select * from users
    where email=$1
    `,([email]))

    if(user.rowCount===0){
      throw new Error("Invalid email")
    }
    const matchPassword= await bcrypt.compare(password,user.rows[0].password)
    if(!matchPassword){
      throw new Error("Invalid password")
    }

    const jwtPayload={
      user_id : user.rows[0].id,
      role : user.rows[0].role
    }

  const options: SignOptions = {
    expiresIn: config.jwt_expire_in ?? '7d'
};

const accessToken = jwt.sign(
    jwtPayload,
    config.jwt_secret,
    options
);

    return {
    token: accessToken,
    user:{
      id: user.rows[0].id,
      name: user.rows[0].name,
      email: user.rows[0].email,
      role: user.rows[0].role,
    },
  };
    

}

export const authService={
    createUserInDb,
    loginUser
}