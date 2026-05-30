const amqp = require('amqplib');
require('dotenv').config();

let connection = null;
let channel = null;

const connectRabbitMQ = async () => {
  try {
    const url = `amqp://${process.env.RABBITMQ_USER}:${process.env.RABBITMQ_PASSWORD}@${process.env.RABBITMQ_HOST}:${process.env.RABBITMQ_PORT}`;
    connection = await amqp.connect(url);
    channel = await connection.createChannel();
    await channel.assertQueue('application_notifications', { durable: true });
    console.log('RabbitMQ connected and queue ready');
    return channel;
  } catch (err) {
    console.error('RabbitMQ connection failed:', err);
    throw err;
  }
};

const getChannel = () => channel;

const closeRabbitMQ = async () => {
  if (channel) await channel.close();
  if (connection) await connection.close();
};

module.exports = { connectRabbitMQ, getChannel, closeRabbitMQ };