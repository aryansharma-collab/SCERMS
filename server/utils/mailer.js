const nodemailer = require('nodemailer');
require('dotenv').config();

let transporter = null;

const getTransporter = async () => {
  if (transporter) return transporter;

  // In development, create an Ethereal test account if no SMTP credentials are set
  if (process.env.NODE_ENV === 'development' && !process.env.SMTP_USER) {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log('✓ Email: using Ethereal test account -', testAccount.user);
  } else {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  return transporter;
};

const sendEmail = async ({ to, subject, html }) => {
  try {
    const transport = await getTransporter();
    const info = await transport.sendMail({
      from: process.env.SMTP_FROM || 'noreply@scerms.college.edu',
      to,
      subject,
      html,
    });

    if (process.env.NODE_ENV === 'development') {
      console.log('  ✉ Email preview:', nodemailer.getTestMessageUrl(info));
    }

    return info;
  } catch (err) {
    console.error('Email send error:', err.message);
    // Non-fatal: don't crash if email fails
    return null;
  }
};

module.exports = { sendEmail, getTransporter };
