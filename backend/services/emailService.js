const nodemailer = require('nodemailer');

const sendOrderConfirmation = async (user, order) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.example.com',
      port: process.env.SMTP_PORT || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER || 'test@example.com',
        pass: process.env.SMTP_PASS || 'pass',
      },
    });

    const html = `
      <h1>Order Confirmation</h1>
      <p>Hi ${user.name},</p>
      <p>Your order #${order._id} has been placed successfully.</p>
      <p>Total: Rs.${order.totalAmount}</p>
    `;

    await transporter.sendMail({
      from: process.env.SMTP_USER || 'test@example.com',
      to: user.email,
      subject: 'Order Confirmation - ShopReward',
      html,
    });
  } catch (error) {
    console.error('Email sending failed:', error.message);
  }
};

module.exports = { sendOrderConfirmation };
