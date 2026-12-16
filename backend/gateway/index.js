import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import proxy from "express-http-proxy";
import http from "http";

import {protect} from "./middleware/protect.js";
import { proxyWithHeader } from "./utils/proxyWithHeader.js";
import {getCurrentUser} from "./controllers/user.controller.js";



dotenv.config()

const port = process.env.PORT || 8000

const app = express() //main application instance


app.use(cors({ 
    origin : process.env.FRONTEND_URL,
    credentials : true
}))

//parse browser cookies
app.use(cookieParser()) 
//log incoming request
app.use(morgan("dev"))

//creating http server

const server = http.createServer(app);

// health -check endpoint

app.get("/",(req,res) => {

    res.status(200).json({
        message : "Hello from CodeHive Gateway"
    });

});

//current authen
app.get("/api/me",protect,getCurrentUser);

// protected microservice routes

app.use(
    "/api/project",
    protect,
    proxyWithHeader(
        process.env.PROJECT_SERVICE || "http://localhost:8002"
    )
)

app.use(
    "/api/ai",
    protect,
    proxyWithHeader(
        process.env.FILE_SERVICE || "http://localhost:8003"
    )
);

app.use(
    "/api/ai",
    protect,
    proxyWithHeader(
        process.env.AI_SERVICE || "http://localhost:8004"
    )
);

app.use(
    "/api/terminal",
    protect,
    proxy(
        process.env.TERMINAL_SERVICE || "http://localhost:8005"
    )
);

app.use(
    "/api/payment",
    protect,
    proxyWithHeader(
        process.env.PAYMENT_SERVICE || "http://localhost:8004"
    )
);

// start the gateway

server.listen(port , "0.0.0.0" , ()=>{
    console.log(`CodeHive Gateway runnnig on port ${port}`);
});

