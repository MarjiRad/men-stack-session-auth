
const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const bcrypt = require("bcrypt");

//show the Form
router.get("/sign-up", (req, res) => {
  res.render("auth/sign-up.ejs");
});

//Route handler function(trying add user)
router.post("/sign-up", async (req, res) => {

   //check if the user exist
   //Get the user
   const userInDatabase = await User.findOne({ username: 
   req.body.username });

   //if userInDatabase has value,reject the user
   if (userInDatabase) {
     return res.status(401).send("Username already taken.");
    };
   //check if the password and confimPassword matched
   if (req.body.password !== req.body.confirmPassword) {
     return res.status(401).send("Password and Confirm Password must match");
    };
   
   //Hash the password
   const hashedPassword = bcrypt.hashSync(req.body.password, 10);
   req.body.password = hashedPassword;

   const user = await User.create(req.body);
   res.send(`Thanks for signing up ${user.username}`);
});

router.get("/sign-in", (req, res) => {
   res.render("auth/sign-in.ejs");
});

router.post("/sign-in", async (req, res)=> {

    //Does the user exist?
    const userInDatabase = await User.findOne({username: req.body.username});
    
    //if No throw error
    if (!userInDatabase) {
        return res.status(401).send("login failed. Please try again.");
    };

    //Does the password hash match?
    const validPassword = bcrypt.compareSync(
    req.body.password, userInDatabase.password);

    //if No, throw error
    if (!validPassword) {
        return res.status(401).send("Login failed. Please try again.");
    };
    //Allow login, start session
    req.session.user = {
        username: userInDatabase.username,
        _id: userInDatabase._id
    };
    res.redirect("/");
});

router.get("/sign-out", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});



module.exports = router;
