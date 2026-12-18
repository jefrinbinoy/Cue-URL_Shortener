import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError.js";

export const errorHandler:ErrorRequestHandler=(err,req,res,next)=>{ 
    if(err instanceof AppError){ 
        return res.status(err.statusCode).json({ 
            messsage: err.message
        })
    }
    console.error("Unexpected error: ",err)
    return res.status(500).json({ 
        message: "Internal Server Error"
    })
}