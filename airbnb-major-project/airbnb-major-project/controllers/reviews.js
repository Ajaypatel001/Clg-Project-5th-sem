const pool = require("../db");

module.exports.createReview = async (req, res) => {
    let { id } = req.params;
    
    // Check if listing exists
    const [rows] = await pool.execute('SELECT * FROM listings WHERE id = ?', [id]);

    if (rows.length === 0) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    const { comment, rating } = req.body.review;
    const author_id = req.user.id || req.user._id;

    // Insert review
    await pool.execute(
        'INSERT INTO reviews (comment, rating, listing_id, author_id) VALUES (?, ?, ?, ?)',
        [comment, rating, id, author_id]
    );

    req.flash("success", "New Review created!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyReview = async (req, res) => {
    let { id, reviewId } = req.params;

    // Delete review directly. The association is handled via foreign key, not an array of ObjectIds.
    await pool.execute('DELETE FROM reviews WHERE id = ? AND listing_id = ?', [reviewId, id]);

    req.flash("success", "Review deleted!");
    res.redirect(`/listings/${id}`);
};