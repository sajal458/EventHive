import type { Request, Response } from "express";
import { authService } from "./auth.service";


const createUser= async(req : Request,res : Response)=>{
        try {
          const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

          const result=await authService.createUserInDb(req.body)
          if (!result.data){
                return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }
        res.status(201).json({
          success : true,
          msg : "User registered successfully",
          data : result.data
        })
          
       } catch (error : any) {
    res.status(409).json({
    success:false,
    message: error?.message,
    error:error

  })




}}


const loginUser=async(req:Request,res:Response)=>{

try {
  const result=await authService.loginUser(req.body)
   res.status(200).json({
    success:true,
    message: "Login successful",
    data: result
})

} catch (error : any) {
  res.status(401).json({
    success:false,
    message: error?.message,
    error:error

  })
  
}

}

export const authController={
    createUser,
    loginUser
}