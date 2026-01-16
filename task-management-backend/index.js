import connectDB from "./db/index.js";
import Task from "./models/task.model.js";

import app from "./app.js";

connectDB()
.then(()=>{

    app.listen(process.env.PORT ,()=>{
        console.log(`\n🚀 Server running on port ${process.env.PORT }`);
    });

})
.catch((err)=>{
    console.log("Failed to connect to DB, server not started",err);
})



