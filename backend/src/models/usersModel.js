const mongoose = require('mongoose')


const userModel =  new mongoose.Schema({
    name: {
        type: String,
        minLength: [3, 'name should  be at least 3 characters'],
        maxLength: [30, 'name should be at least 30 characters long'],
        required: [true, 'name is required'],
        validate:{
            validator:(v)=>{
                return /^[a-zA-ZÀ-ÿ\s'-]+$/.test(v)
            },
            message: props=> `${props.value} is not a valid name`
        }
    },


    email:{
        type: String,
        unique: true,
        required: [true, 'email is required'],
        validate:{
            validator: (v)=>{
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
            },
            message: props => `${props.value} is not a valid email`
        }
    },



    password:{
        type: String,
        required:[true, "password is required"],
        minLength: [6, 'password should be at least 6 characters long'],
        maxLength: [130, 'password should be at most 130 characters long'],
    },

    role:{
        type:String,
        enum:['user', 'admin'],
        default: 'user'
    }
})


const user = mongoose.model('users', userModel)



module.exports = user