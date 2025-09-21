const express = require('express')

const userRouter = express.Router()

const {signUpController, logInController, getProfileController} = require('../controllers/UserController')
const {signUpValidation} = require('../middlewares/authValidation')
const {logInValidation} = require('../middlewares/authValidation')
const ensureAuthenticated = require('../middlewares/authMiddleware')



userRouter.post('/signup', signUpValidation, signUpController )
userRouter.post('/login' , logInValidation , logInController)
userRouter.get('/profile', ensureAuthenticated, getProfileController)


module.exports =  userRouter



