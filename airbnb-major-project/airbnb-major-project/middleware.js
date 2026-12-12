const pool = require("./db");
const ExpressError = require("./utils/ExpressError");
const { listingSchema, reviewSchema } = require("./Schema.js");

module.exports.isloggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in to create listing!");
        return res.redirect("/users/login");
    }
    next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;
    const [rows] = await pool.execute('SELECT * FROM listings WHERE id = ?', [id]);
    if (rows.length === 0) return res.redirect('/listings');
    let listing = rows[0];
    
    let currUserId = res.locals.currUser ? (res.locals.currUser.id || res.locals.currUser._id) : null;
    if (!currUserId || listing.owner_id !== currUserId) {
        req.flash("error", "You are not the owner of the listing");
        return res.redirect(`/listings/${id}`);
    }

    next();
};

module.exports.validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map(el => el.message).join(",");
        throw new ExpressError(400, errMsg);
    }
    next();
};

module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map(el => el.message).join(",");
        throw new ExpressError(400, errMsg);
    }
    next();
};

module.exports.isReviewAuthor = async (req,res,next) =>{
    let {id,reviewId} =  req.params;
    const [rows] = await pool.execute('SELECT * FROM reviews WHERE id = ?', [reviewId]);
    if (rows.length === 0) return res.redirect(`/listings/${id}`);
    let review = rows[0];

    let currUserId = res.locals.currUser ? (res.locals.currUser.id || res.locals.currUser._id) : null;
    if (!currUserId || review.author_id !== currUserId) {
        req.flash("error", "You are not the author of the review");
        return res.redirect(`/listings/${id}`);
    }

    next();
};