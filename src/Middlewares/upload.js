import multer from "multer";



const storage=multer.diskStorage({


    destination:"uploads/",
    filename:(req,file,cb)=>{


        cb(null,Date.now()+".png");

    }

});



export const upload=multer({storage});