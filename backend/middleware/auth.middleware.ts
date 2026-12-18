import type{Request,Response,NextFunction} from "express" 
import { getSession } from "../redis/index.js"

export async function authenticateUser(req:Request,res:Response,next:NextFunction){
    try{
        const sessionID=req.cookies.sessionID
        if(!sessionID){
            return res.status(401).json({
                message: "Not authenticated"
            })
        }
        const userID=await getSession(sessionID)
        if(userID===null){ 
            return res.status(401).json({ 
                message: "Session invalid or expired"
            })
        }
        req.userID=userID
        next()
    } catch(err){ 
        next(err)
    }
}