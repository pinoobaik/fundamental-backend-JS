const Joi = require('joi');

const userRegisterSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('user', 'admin').default('user'),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const companySchema = Joi.object({
  name: Joi.string().required(),
  location: Joi.string().required(),
  description: Joi.string().required(),
});

const companyUpdateSchema = Joi.object({
  name: Joi.string().min(1).optional(),
  location: Joi.string().optional(),
  description: Joi.string().optional(),
});

const categorySchema = Joi.object({
  name: Joi.string().required(),
});

const categoryUpdateSchema = Joi.object({
  name: Joi.string().min(1).optional(),
});

const jobSchema = Joi.object({
  company_id: Joi.string().required(),
  category_id: Joi.string().required(),
  title: Joi.string().required(),
  description: Joi.string().optional(),
  job_type: Joi.string().optional(),
  experience_level: Joi.string().optional(),
  location_type: Joi.string().optional(),
  location_city: Joi.string().optional(),
  salary_min: Joi.number().optional(),
  salary_max: Joi.number().optional(),
  is_salary_visible: Joi.boolean().optional(),
  status: Joi.string().valid('open', 'close').default('open'),
});

const jobUpdateSchema = Joi.object({
  company_id: Joi.string().optional(),
  category_id: Joi.string().optional(),
  title: Joi.string().min(1).optional(),
  description: Joi.string().optional(),
  job_type: Joi.string().valid('full-time', 'part-time', 'contract', 'internship').optional(),
  experience_level: Joi.string().valid('entry', 'mid', 'senior', 'lead').optional(),
  location_type: Joi.string().valid('remote', 'onsite', 'hybrid').optional(),
  location_city: Joi.string().optional(),
  salary_min: Joi.number().min(0).optional(),
  salary_max: Joi.number().min(0).optional(),
  is_salary_visible: Joi.boolean().optional(),
  status: Joi.string().valid('open', 'close').optional(),
});

const applicationSchema = Joi.object({
  user_id: Joi.string().required(),
  job_id: Joi.string().required(),
  status: Joi.string().valid('pending', 'accepted', 'rejected').default('pending'),
});

const applicationUpdateSchema = Joi.object({
  status: Joi.string().valid('pending', 'accepted', 'rejected').required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

module.exports = {
  userRegisterSchema,
  companySchema,
  categorySchema,
  jobSchema,
  applicationSchema,
  loginSchema,
  refreshTokenSchema,
  categoryUpdateSchema,
  companyUpdateSchema,
  jobUpdateSchema,
  applicationUpdateSchema,
  validate: require('../middlewares/validate'), // re-export
};