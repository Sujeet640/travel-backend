const { default: mongoose } = require("mongoose");

let adminSchema = new mongoose.Schema({

    name:{
        Type:String
    }
    ,
    email:{
        type:String,
        unique:true,
    },
    password:{
        type:String,

    },
    isStatus:{
        
    }

},{timestamps:true})

let admin = mongoose.model("admin",adminSchema);

module.exports = admin;