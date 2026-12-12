//index.js

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const errorHandler = require('./middleware/module1Middleware/errorHandler');
const adminRoutes = require('./routes/Auth/adminRoutes');
const jobRoutes = require('./routes/p&r/jobRoutes');
const AuthRoutes = require("./routes/p&r/AuthRoutes");
const jobApplyRoutes = require('./routes/p&r/JobApplyRoutes');
const savedJobRoutes = require('./routes/p&r/savedJobRoutes');
const trainingRoutes = require('./routes/p&r/trainingRoutes');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use('/api/admin', adminRoutes);
app.use('/api/jobs/saved', savedJobRoutes); // MUST BE BEFORE /api to avoid collision with /jobs/:type/:id
app.use('/api', jobRoutes);
app.use("/api/auth", AuthRoutes);
app.use('/api/applications', jobApplyRoutes);
app.use('/api/training', trainingRoutes);

const rpAuthRoutes = require('./routes/R&P/rp_u_registerRoutes');
const rpGuidanceRoutes = require('./routes/R&P/guidanceRoutes');
app.use('/api/rp', rpAuthRoutes);
app.use('/api/rp/guidance', rpGuidanceRoutes);


// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


