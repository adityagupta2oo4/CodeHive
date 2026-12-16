import redis from "../../shared/redis/redis.js";

export const protect = async (req, res, next) =>{
    try{

        // read the session id from the browser cookie.

        const sessionId = req.cookies?.session;

        if(!sessionId){
            return res.status(401).json({
                message : "unauthorized"
            });
        }

        const result = await redis.get(`session-${sessionId}`); // return json string

        if(!result){
            return res.status(401).json({
                message:"session not found"
            });
        }

        req.user = JSON.parse(result); // convert json string to json 
        next();

    }
    catch(error){
        console.error("Authentication middleware error:",error);

        return res.status(500).json({
            message: "Internal authentication error"
        });
    }
};