require('dotenv').config();
const amqp = require('amqplib');
const nodemailer = require('nodemailer');
const { Pool } = require('pg');

// Konfigurasi PostgreSQL
const pool = new Pool({
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  host: process.env.PGHOST,
  port: process.env.PGPORT,
});

// Konfigurasi Nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: parseInt(process.env.MAIL_PORT),
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASSWORD,
  },
});

const processApplication = async (applicationId) => {
  const query = `
    SELECT 
      a.id,
      a.created_at as application_date,
      applicant.email as applicant_email,
      applicant.name as applicant_name,
      j.title as job_title,
      owner.email as owner_email,
      owner.name as owner_name
    FROM applications a
    JOIN users applicant ON a.user_id = applicant.id
    JOIN jobs j ON a.job_id = j.id
    JOIN companies c ON j.company_id = c.id
    JOIN users owner ON c.user_id = owner.id
    WHERE a.id = $1
  `;
  try {
    const result = await pool.query(query, [applicationId]);
    if (result.rows.length === 0) {
      console.log(`Application ${applicationId} not found`);
      return;
    }
    const data = result.rows[0];
    
    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to: data.owner_email,
      subject: `New Application for "${data.job_title}"`,
      html: `
        <h2>New Job Application Notification</h2>
        <p>Dear ${data.owner_name},</p>
        <p>A candidate has applied for the position <strong>${data.job_title}</strong>.</p>
        <h3>Applicant Details:</h3>
        <ul>
          <li><strong>Name:</strong> ${data.applicant_name}</li>
          <li><strong>Email:</strong> ${data.applicant_email}</li>
          <li><strong>Application Date:</strong> ${new Date(data.application_date).toLocaleString()}</li>
        </ul>
        <p>Please log in to the system to review.</p>
        <hr>
        <p><em>This is an automated notification from OpenJob API.</em></p>
      `,
    });
    console.log(`Email sent to ${data.owner_email} for application ${applicationId}`);
  } catch (err) {
    console.error(`Error processing application ${applicationId}:`, err);
  }
};

const startConsumer = async () => {
  const url = `amqp://${process.env.RABBITMQ_USER}:${process.env.RABBITMQ_PASSWORD}@${process.env.RABBITMQ_HOST}:${process.env.RABBITMQ_PORT}`;
  const connection = await amqp.connect(url);
  const channel = await connection.createChannel();
  await channel.assertQueue('application_notifications', { durable: true });
  console.log('Consumer waiting for messages...');
  
  channel.consume('application_notifications', async (msg) => {
    if (msg) {
      const appId = msg.content.toString();
      console.log(`Received application ${appId}`);
      await processApplication(appId);
      channel.ack(msg);
    }
  });
};

startConsumer().catch(console.error);