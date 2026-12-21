const mongoose=require("mongoose");
const incidentSchema=new mongoose.Schema(
    {
        title:{
            type:String,
            required:true,
            trim:true,
        },
        description:{
            type:String,
            required: true
        },
        severity:{
            type:String,
            enum:["Low","Medium","High","Critical"],
            default:"Low",
        },
        status:{
            type:String,
            enum: ["Investigating", "Identified", "Resolved"],
            default: "Investigating",
        },
            service: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true,
        },
    },
      { timestamps: true }
);
module.exports = mongoose.model("Incident", incidentSchema);