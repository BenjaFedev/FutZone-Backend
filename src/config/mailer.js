import nodemailer from 'nodemailer';

export const createTransporter = () => {
  if (!process.env.MAIL_HOST || !process.env.MAIL_USER || !process.env.MAIL_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT || 2525),
    auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
  });
};
