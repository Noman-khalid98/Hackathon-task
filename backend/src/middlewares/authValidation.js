const joi = require('joi')

//signup middleware validation
const signUpValidation = (req, res, next) => {


    const authSchema = joi.object({

        name: joi.string().min(3).max(30).required(),
        email: joi.string().email().required(),
        password: joi.string().min(6).max(130).required()

    })

    const { error } = authSchema.validate(req.body)
    if (error) {
        return res.status(400).json({
            success: false,
            message: "bad request", error
        })
    }
    next()

}

// login middleware validation
const logInValidation = (req, res, next) => {

    const authSchema = joi.object({

        email: joi.string().email().required(),
        password: joi.string().min(6).max(130).required().custom((value, helpers)=>{

      const hasUpperCase = /[A-Z]/.test(value);
      const hasLowerCase = /[a-z]/.test(value);
      const hasNumber = /[0-9]/.test(value);
      const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);

      if (!hasUpperCase || !hasLowerCase || !hasNumber || !hasSpecialChar) {
        return helpers.message(
          'Password must contain uppercase, lowercase, number, and special character'
        )
    }



        })








        
    })

    const { error } = authSchema.validate(req.body)

    if (error) {
        return res.status(400).json({
            success: false,
            message: "bad request", error
        })
    }

    next()

}









module.exports = {
    signUpValidation,
    logInValidation
}