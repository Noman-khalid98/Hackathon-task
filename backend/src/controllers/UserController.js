
const bycrypt = require('bcrypt')   // used for password hashing
const jwt = require('jsonwebtoken')  // create json webToken
const user = require("../models/usersModel") 





const signUpController = async (req, res) => {

    try {

        const { name, email, password } = req.body
        const existingUser = await user.findOne({ email })
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "user already exists"
            })
        }
        const addUser = new user({ name, email, password })
        addUser.password = await bycrypt.hash(password, 10)
        await addUser.save()

        // Generate JWT token for the new user
        const jwtToken = jwt.sign({ 
            email: addUser.email, 
            id: addUser._id,
            name: addUser.name 
        }, process.env.JWT_SECRET || 'fallback-secret-key', { expiresIn: '24h' })

        res.status(201).json({
            success: true,
            message: "user add successfully",
            data: {
                user: addUser,
                token: jwtToken
            }
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "internal server error",
            error: error.message
        })
    }

}

const logInController = async (req, res) => {

    try {

        const { email, password } = (req.body)

        const existingUser = await user.findOne({ email })

        if (!existingUser) {
            return res.status(400).json({
                success: false,
                message: "authentication failed"
            })
        }

        const isPasswordEqual = await bycrypt.compare(password, existingUser.password)

        if (!isPasswordEqual) {
            return res.status(400).json({
                success: false,
                message: "wrong password"
            })
        }

        const jwtToken = jwt.sign({ 
            email: existingUser.email, 
            id: existingUser._id,
            name: existingUser.name 
        }, process.env.JWT_SECRET || 'fallback-secret-key', { expiresIn: '24h' })

        res.status(200).json({
            success: true,
            message: "login successfull",
            jwtToken,
            email,
            name: existingUser.name

        })

    }



    catch (error) {
        res.status(500).json({
            success: false,
            message: "internal server error",
            error: error.message
        })
    }





}





const getProfileController = async (req, res) => {
    try {
        // User data is already available from authMiddleware
        const userData = {
            id: req.user.id,
            email: req.user.email,
            name: req.user.name
        };

        res.status(200).json({
            success: true,
            message: "Profile retrieved successfully",
            user: userData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

module.exports = {
    signUpController,
    logInController,
    getProfileController
}