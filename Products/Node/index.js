const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const AuthRoutes = require("./routes/AuthRoutes");
//const userRoutes = require("../routes/userRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const ItemRoutes = require('./routes/ItemRoutes');


dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", AuthRoutes);
//app.use("/api/user", userRoutes)
app.use("/api/category", categoryRoutes);
app.use('/api/items', ItemRoutes);

// Use the user routes for user registration and login
//app.use("/api/user", userRoutes); // Add the user routes here

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
