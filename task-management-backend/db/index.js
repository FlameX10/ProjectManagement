import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();



const url = process.env.MONGO_DB_URL;
console.log("MongoDB URL:", url);

const connectDB= async()=>{

    try {
        const connectionInstance= await mongoose.connect(url,{
            dbName:process.env.DB_Name,
        })

        console.log(`\n MongoDB connected!! DB HOST:, ${connectionInstance.connection.host}`);

    } catch (error) {

         console.log("MONGODB CONNECTION ERROR" , error);
        process.exit(1)
        
    }
}

export default connectDB;