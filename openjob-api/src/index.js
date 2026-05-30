require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

const { connectRedis } = require('./config/redis');
const { connectRabbitMQ } = require('./config/rabbitmq');

// Middleware global
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Untuk upload file (documents) nanti
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Import routes
const usersRoutes = require('./routes/users');
const authRoutes = require('./routes/authentications');
const companiesRoutes = require('./routes/companies');
const categoriesRoutes = require('./routes/categories');
const jobsRoutes = require('./routes/jobs');
const applicationsRoutes = require('./routes/applications');
const bookmarksRoutes = require('./routes/bookmarks');
const profileRoutes = require('./routes/profile');
const documentsRoutes = require('./routes/documents');  

// Gunakan routes
app.use('/users', usersRoutes);
app.use('/authentications', authRoutes);
app.use('/companies', companiesRoutes);
app.use('/categories', categoriesRoutes);
app.use('/jobs', jobsRoutes);
app.use('/applications', applicationsRoutes);
app.use('/bookmarks', bookmarksRoutes);
app.use('/profile', profileRoutes);
app.use('/documents', documentsRoutes);

// Middleware error handling (harus di paling akhir)
app.use(require('./middlewares/errorHandler'));

app.listen(port, () => {
  console.log(`Server running on http://${process.env.HOST || 'localhost'}:${port}`);
});

connectRedis().catch(console.error);
connectRabbitMQ().catch(console.error);