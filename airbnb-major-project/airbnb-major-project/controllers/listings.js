const axios = require("axios");
const pool = require("../db");

// INDEX
module.exports.index = async (req, res) => {
  const [allListings] = await pool.execute('SELECT * FROM listings');
  
  // Add _id property to make it compatible with EJS templates that expect MongoDB ObjectId
  const mappedListings = allListings.map(listing => {
      listing._id = listing.id;
      listing.image = { url: listing.image_url, filename: listing.image_filename };
      return listing;
  });

  res.render("listings/index.ejs", { allListings: mappedListings });
};

// NEW FORM
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

// SHOW LISTING
module.exports.showListing = async (req, res) => {
  const [listingRows] = await pool.execute(
    'SELECT l.*, u.username as owner_username, u.email as owner_email FROM listings l JOIN users u ON l.owner_id = u.id WHERE l.id = ?', 
    [req.params.id]
  );

  if (listingRows.length === 0) {
    req.flash("error", "Listing not found");
    return res.redirect("/listings");
  }

  const listing = listingRows[0];
  listing._id = listing.id;
  listing.owner = { _id: listing.owner_id, username: listing.owner_username, email: listing.owner_email };
  listing.image = { url: listing.image_url, filename: listing.image_filename };

  // Fetch reviews
  const [reviews] = await pool.execute(
    'SELECT r.*, u.username as author_username FROM reviews r JOIN users u ON r.author_id = u.id WHERE r.listing_id = ?',
    [req.params.id]
  );
  
  listing.reviews = reviews.map(r => ({
    _id: r.id,
    comment: r.comment,
    rating: r.rating,
    createdAt: r.created_at,
    author: { _id: r.author_id, username: r.author_username }
  }));

  let latitude = listing.lat;
  let longitude = listing.lng;

  res.render("listings/show.ejs", {
    listing,
    latitude,
    longitude,
  });
};

// CREATE LISTING
module.exports.createListing = async (req, res) => {
  const { location, country } = req.body.listing;

  let geoData;

  try {
    const geoResponse = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
          q: `${location}, ${country}`,
          format: "json",
          limit: 1,
        },
        headers: {
          "User-Agent": "WonderlustApp/1.0",
        },
      }
    );

    geoData = geoResponse.data;

    if (!geoData || geoData.length === 0) {
      req.flash("error", "Location not found");
      return res.redirect("/listings/new");
    }
  } catch (err) {
    console.log(err.message);
    req.flash("error", "Geocoding failed");
    return res.redirect("/listings/new");
  }

  // CREATE LISTING OBJECT
  const title = req.body.listing.title;
  const description = req.body.listing.description;
  const price = req.body.listing.price || 0;
  
  const owner_id = req.user.id || req.user._id;

  const image_url = req.file ? req.file.path : null;
  const image_filename = req.file ? req.file.filename : null;

  const lng = Number(geoData[0].lon);
  const lat = Number(geoData[0].lat);

  await pool.execute(
    'INSERT INTO listings (title, description, image_url, image_filename, price, location, country, lat, lng, owner_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [title, description, image_url, image_filename, price, location, country, lat, lng, owner_id]
  );

  req.flash("success", "Listing created successfully!");

  res.redirect("/listings");
};

// EDIT FORM
module.exports.renderEditform = async (req, res) => {
  let { id } = req.params;

  const [rows] = await pool.execute('SELECT * FROM listings WHERE id = ?', [id]);

  if (rows.length === 0) {
    req.flash("error", "Listing you requested for does not exist");
    return res.redirect("/listings");
  }

  const listing = rows[0];
  listing._id = listing.id;
  listing.image = { url: listing.image_url, filename: listing.image_filename };

  let originalImageUrl = listing.image_url;

  if (originalImageUrl) {
      originalImageUrl = originalImageUrl.replace(
        "/upload",
        "/upload/w_250"
      );
  }

  res.render("listings/edit.ejs", {
    listing,
    originalImageUrl,
  });
};

// UPDATE LISTING
module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  const l = req.body.listing;

  let lat = null, lng = null;

  try {
      const geoResponse = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
          params: {
            q: `${l.location}, ${l.country}`,
            format: "json",
            limit: 1,
          },
          headers: {
            "User-Agent": "WonderlustApp/1.0",
          },
        }
      );

      const geoData = geoResponse.data;

      if (geoData.length) {
        lng = parseFloat(geoData[0].lon);
        lat = parseFloat(geoData[0].lat);
      }
  } catch(e) {
      console.log(e);
  }

  let image_url = null;
  let image_filename = null;
  if (req.file) {
      image_url = req.file.path;
      image_filename = req.file.filename;
  }

  if (image_url && lat !== null) {
      await pool.execute(
        'UPDATE listings SET title=?, description=?, price=?, location=?, country=?, image_url=?, image_filename=?, lat=?, lng=? WHERE id=?',
        [l.title, l.description, l.price, l.location, l.country, image_url, image_filename, lat, lng, id]
      );
  } else if (image_url) {
      await pool.execute(
        'UPDATE listings SET title=?, description=?, price=?, location=?, country=?, image_url=?, image_filename=? WHERE id=?',
        [l.title, l.description, l.price, l.location, l.country, image_url, image_filename, id]
      );
  } else if (lat !== null) {
      await pool.execute(
        'UPDATE listings SET title=?, description=?, price=?, location=?, country=?, lat=?, lng=? WHERE id=?',
        [l.title, l.description, l.price, l.location, l.country, lat, lng, id]
      );
  } else {
      await pool.execute(
        'UPDATE listings SET title=?, description=?, price=?, location=?, country=? WHERE id=?',
        [l.title, l.description, l.price, l.location, l.country, id]
      );
  }

  req.flash("success", "Listing updated!");
  res.redirect(`/listings/${id}`);
};

// DELETE LISTING
module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;

  await pool.execute('DELETE FROM listings WHERE id = ?', [id]);

  req.flash("success", "Listing deleted successfully");

  res.redirect("/listings");
};