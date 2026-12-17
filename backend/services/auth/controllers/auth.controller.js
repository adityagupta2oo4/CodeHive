import crypto from "node:crypto";
import {getAuth} from "firebase-admin/auth";

import {app} from "../config/firebase.js";
import User from "../models/user.model.js";
import redis from "../../../shared/redis/redis.js";

const SESSION_TTL = 7*24*60*60;

export const login = async (req,res) =>{

    try{

        const {token} = req.body; // the token which we got from front end

        if(!token || typeof token !== "string"){
            return res.status(400).json({
                message: "Firebase ID token is required"
            });
        }

        //verifying the recieved token from the firebase admin SDK

        const decoded = await getAuth(app).verifyIdToken(token);

        if(!decoded.uid || !decoded.email){
            return res.status(401).json({
                message : "Invalid FireBase Account Details"
            });
        }

        //finding existing user or creating a new one

        let user = await User.findOne({
            firebaseUid: decoded.uid
        });

        if(!user){
            user = await User.create({
                firebaseUid: decoded.uid,
                name: decoded.name || "user",
                email: decoded.email,
                avatar: decoded.picture || ""
            });
        }

        // removing the previous session from redis

        const previousSessionId = await redis.get(
            `user-session-${user.id}`
        );

        if(previousSessionId){
            await redis.del(`session-${previousSessionId}`);
        }

        // generating new session id random
        const sessionId = crypto.randomUUID();
        
        // extracting from data base and putting it in redis for 7 Days
        const sessionUser = {
            _id : user.id.toString(),
            name : user.name,
            email : user.email,
            avatar : user.avatar,
            credits:user.credits
        };

        // Storing user-session mapping

        await redis.set(
            `user-session-${user._id}`,
            sessionId,
            "EX",
            SESSION_TTL
        );

        //Store the actual Session
        await redis.set(
            `session-${sessionId}`,
            JSON.stringify(sessionUser),
            "EX",
            SESSION_TTL
        );
        // sending the session ID as a HttpInly cookie.

        res.cookie("session",sessionId ,{
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite:
                process.env.NODE_ENV === "production" ? "none":"strict",
            maxAge : SESSION_TTL*1000

        });

        return res.status(200).json({
            message: "Login successful",
            user: sessionUser
        });
    }
    catch(error){
        console.error("Login error", error.message);
        return res.status(401).json({
            message : "Firebase authentication failed"
        });
    }
};

export const logout = async (req,res) =>{
    try{
        const sessionId =req.cookies?.session;
        
        if(sessionId){
            const sessionData = await redis.get(`session-${sessionId}`);

            if(sessionData){
                const user = JSON.parse(sessionData);
                await redis.del(`session-${sessionId}`);
                await redis.del(`user-session-${user._id}`);
            }

            res.clearCookie("session",{
                httpOnly:true,
                secure: process.env.NODE_ENV === "production",
                sameSite: process.env.NODE_ENV === "production" ? "none":"strict"
            });
            return res.status(200).json({
                message:"Logout successful"
            });
        }
    }
    catch(error){
        console.error("Logout error: ", error.message);
        return res.status(500).json({
            message: "Logout failed"
        });
    }
}