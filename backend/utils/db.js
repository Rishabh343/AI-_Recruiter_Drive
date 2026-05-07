import { Pool } from "pg";
import dotenv from "dotenv"
dotenv.config()

const pool =new Pool({
    user:process.env.PG_User,
    host:process.env.PG_Host,
    database:process.env.PG_Database,
    password:process.env.PG_Password,
    port:process.env.PG_Port

})
pool.on("connect",(err)=>{
    console.log(err);
    
})

export default pool;