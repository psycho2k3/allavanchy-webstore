const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { sendError } = require("../utils/http");
const {
    normalizeName,
    validateName,
    validatePassword
} = require("../utils/accountValidation");

const isValidEmail = (value) => {
    return typeof value === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};


// Register User
exports.register = async (req, res) => {

    try {

        const body = req.body || {};
        const name = normalizeName(body.name);
        const email = typeof body.email === "string"
            ? body.email.trim().toLowerCase()
            : "";
        const { password } = body;

        const nameError = validateName(name);

        if (nameError) {
            return res.status(400).json({
                message: nameError
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                message: "A valid email is required"
            });
        }

        const passwordErrors = validatePassword(password, { name, email });

        if (passwordErrors.length > 0) {
            return res.status(400).json({
                message: "Password is not strong enough",
                errors: passwordErrors.map(
                    (rule) => `Password needs: ${rule}`
                )
            });
        }


        const existingUser = await User.findByEmail(email);


        if(existingUser){
            return res.status(400).json({
                message:"User already exists"
            });
        }


        const hashedPassword = await bcrypt.hash(password, 10);


        const user = await User.create(
            name,
            email,
            hashedPassword
        );


        // Never send the password hash back to the client.
        res.status(201).json({
            message:"User created successfully",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });


    } catch(error){

        if (error.code === "23505") {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        return sendError(res, error, "Failed to create account");

    }

};



// Login User
exports.login = async (req,res)=>{

    try{

        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";
        const { password } = req.body;

        if (!isValidEmail(email) || typeof password !== "string") {
            return res.status(400).json({
                message: "A valid email and password are required"
            });
        }


        const user = await User.findByEmail(email);


        if(!user){

            return res.status(401).json({
                message:"Invalid email or password"
            });

        }


        if(user.status === "suspended"){

            return res.status(403).json({
                message:"This account has been suspended"
            });

        }


        const validPassword =
        await bcrypt.compare(
            password,
            user.password
        );


        if(!validPassword){

            return res.status(401).json({
                message:"Invalid email or password"
            });

        }


        const token = jwt.sign(
            {
                id:user.id,
                role:user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn:"7d"
            }
        );


        res.json({

            message:"Login successful",

            token,

            user:{
                id:user.id,
                name:user.name,
                email:user.email,
                role:user.role
            }

        });



    }catch(error){

        return sendError(res, error, "Failed to sign in");

    }

};
