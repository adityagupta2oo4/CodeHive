import proxy from "express-http-proxy"; 

export const proxyWithHeader = (serviceUrl) =>{
    return proxy(serviceUrl , {
        proxyReqOptDecorator: (proxyReqOpts, req) =>{ // option js object used to add things in the http header
            if(req.user) {
                proxyReqOpts.headers["x-user-id"] = req.user._id;
            }

            return proxyReqOpts;
        }
    })
}