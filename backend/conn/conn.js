// const mongoose = require('mongoose');

// const conn = async () => {
//     await mongoose.connect("mongodb+srv://faizmm239-db:03265927180@cluster0.sdtklif.mongodb.net/").then(() => {
//         console.log("DB Connected");
//     })
// }
// conn();




const mongoose = require('mongoose');

const conn = async () => {
    try {
        await mongoose.connect("mongodb+srv://faizmm239-db:03265927180@cluster0.sdtklif.mongodb.net/todo?retryWrites=true&w=majority&appName=Cluster0");
        console.log("DB Connected");
    } catch (error) {
        console.log("DB Connection Error:", error);
    }
}

conn();
