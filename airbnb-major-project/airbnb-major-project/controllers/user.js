const pool = require("../db");
const bcrypt = require("bcryptjs");


module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup");
}

module.exports.signup = async (req, res, next) => {
    try {
        let { username, email, password } = req.body;
        
        // Hash password
        const hash = await bcrypt.hash(password, 10);
        
        // Insert user
        const [result] = await pool.execute(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, hash]
        );
        
        // Fetch new user
        const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [result.insertId]);
        const registeredUser = rows[0];

        req.login(registeredUser, (err) =>{
            if(err){
                return next(err);
            }
             req.flash("success", "Welcome to WanderLust!");
             res.redirect("/listings")
        }); 
    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/users/signup");
    }
}

module.exports.renderloginform = (req, res) => {
    res.render("users/login.ejs");
}



 module.exports.login = async (req, res) => {
        req.flash("success", "Welcome to WanderLust! You are logged in.");
        let redirectUrl = res.locals.redirectUrl || "/listings";
       res.redirect(redirectUrl);
    }
    

 module.exports.logout =   (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "You are logged out now");
        res.redirect("/listings");
    });
}