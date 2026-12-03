import dotenv from 'dotenv'
import path from 'path'
import type { SignOptions } from "jsonwebtoken";
dotenv.config({
    path: path.join(process.cwd(),'.env')
})

const config ={
    port : process.env.PORT,
    connectionSting :process.env.DATABASE_URL as string,
    jwt_secret : process.env.JWT_SECRET as string,
    jwt_expire_in : process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"]
}
export default config