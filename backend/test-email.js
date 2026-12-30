import 'dotenv/config';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER?.trim(),
    pass: process.env.EMAIL_APP_PASSWORD?.replace(/\s/g, '')
  }
});

try {
  await transporter.verify();
  console.log('GMAIL CONNECTION SUCCESS!');
} catch (error) {
  console.log('GMAIL ERROR:', error.message);
}