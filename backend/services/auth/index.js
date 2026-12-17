import "dotenv/config";

import express from "express";
import cookieParser from "cookie-parser";

import { connectDb } from "./config/db.js";
import router from "./routes/auth.route.js";

const app = express();
const port = process.env.PORT || 8001;

app.use(express.json());
app.use(cookieParser());

app.use("/",router);

app.get("/",(req,res)=>{
    res.status(200).json({
        message: "Hello from CodeHive Auth Service"
    });
});

const startServer = async ()=>{
    try{

        await connectDb();

        app.listen(port, "0.0.0.0", ()=>{
            console.log(`Auth service started at port: ${port}`);
        })

    }
    catch(error){
        console.error("Auth service load failed: ",error.message);
        process.exit(1);
    }
}

startServer();

