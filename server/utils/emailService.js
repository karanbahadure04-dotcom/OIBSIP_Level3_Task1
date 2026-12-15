const nodemailer = require('nodemailer');

// In-memory log of all sent notification and auth emails for instant review in demo/production
const emailLogs = [];

let transporter = null;

const getTransporter = async () => {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    // Ethereal test transporter / fallback logger
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      console.log('📧 Nodemailer initialized with Ethereal test mailbox:', testAccount.user);
    } catch (err) {
      console.warn('Ethereal setup failed, using json stream fallback:', err.message);
      transporter = nodemailer.createTransport({
        jsonTransport: true
      });
    }
  }
  return transporter;
};

// 1. Send Email Verification Link
exports.sendVerificationEmail = async (email, token, name = 'Valued Customer') => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const verifyUrl = `${clientUrl}/verify-email/${token}`;

  const mailOptions = {
    from: '"PizzaNova" <no-reply@pizzanovapizza.com>',
    to: email,
    subject: '🍕 Verify Your PizzaNova Account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #fecdd3; border-radius: 12px; background: #fff5f5;">
        <h1 style="color: #e11d48; margin-top: 0;">Welcome to PizzaNova, ${name}!</h1>
        <p style="color: #4b5563; font-size: 16px;">Thank you for registering. Please verify your email address to confirm your account and start ordering delicious handcrafted pizzas.</p>
        <div style="margin: 28px 0; text-align: center;">
          <a href="${verifyUrl}" style="background-color: #e11d48; color: #ffffff; padding: 14px 28px; font-weight: bold; font-size: 16px; text-decoration: none; border-radius: 8px; display: inline-block;">Verify Email Address</a>
        </div>
        <p style="color: #6b7280; font-size: 14px;">Or copy and paste this link in your browser:</p>
        <p style="color: #e11d48; font-size: 14px; word-break: break-all;">${verifyUrl}</p>
        <p style="color: #9ca3af; font-size: 12px; margin-top: 24px;">Link valid for 24 hours. If you did not create this account, please ignore this email.</p>
      </div>
    `
  };

  try {
    const t = await getTransporter();
    const info = await t.sendMail(mailOptions);
    const previewUrl = nodemailer.getTestMessageUrl(info);

    const logEntry = {
      id: `mail_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      type: 'VERIFICATION',
      to: email,
      subject: mailOptions.subject,
      previewUrl: previewUrl || null,
      verifyUrl,
      timestamp: new Date()
    };
    emailLogs.unshift(logEntry);

    console.log(`✉️ Verification email sent to: ${email}`);
    if (previewUrl) console.log(`🔗 Preview email: ${previewUrl}`);

    return { success: true, previewUrl, verifyUrl };
  } catch (err) {
    console.error('Failed to send verification email:', err);
    return { success: false, error: err.message, verifyUrl };
  }
};

// 2. Send Password Reset Link
exports.sendPasswordResetEmail = async (email, token, name = 'Customer') => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/reset-password/${token}`;

  const mailOptions = {
    from: '"PizzaNova Security" <security@pizzanovapizza.com>',
    to: email,
    subject: '🔑 Reset Your PizzaNova Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #fed7aa; border-radius: 12px; background: #fffaf0;">
        <h1 style="color: #ea580c; margin-top: 0;">Password Reset Request</h1>
        <p style="color: #4b5563; font-size: 16px;">Hello ${name}, we received a request to reset your password for your PizzaNova account.</p>
        <div style="margin: 28px 0; text-align: center;">
          <a href="${resetUrl}" style="background-color: #ea580c; color: #ffffff; padding: 14px 28px; font-weight: bold; font-size: 16px; text-decoration: none; border-radius: 8px; display: inline-block;">Reset My Password</a>
        </div>
        <p style="color: #6b7280; font-size: 14px;">Or copy and paste this link in your browser:</p>
        <p style="color: #ea580c; font-size: 14px; word-break: break-all;">${resetUrl}</p>
        <p style="color: #9ca3af; font-size: 12px; margin-top: 24px;">This link is valid for 1 hour. If you didn't request a password reset, you can safely ignore this email.</p>
      </div>
    `
  };

  try {
    const t = await getTransporter();
    const info = await t.sendMail(mailOptions);
    const previewUrl = nodemailer.getTestMessageUrl(info);

    const logEntry = {
      id: `mail_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      type: 'PASSWORD_RESET',
      to: email,
      subject: mailOptions.subject,
      previewUrl: previewUrl || null,
      resetUrl,
      timestamp: new Date()
    };
    emailLogs.unshift(logEntry);

    console.log(`✉️ Password reset email sent to: ${email}`);
    if (previewUrl) console.log(`🔗 Preview email: ${previewUrl}`);

    return { success: true, previewUrl, resetUrl };
  } catch (err) {
    console.error('Failed to send password reset email:', err);
    return { success: false, error: err.message, resetUrl };
  }
};

// 3. Send Automated Low-Stock Alert to Admin (via cron or threshold breach)
exports.sendLowStockAlert = async (lowStockItems, adminEmail = 'admin@pizzanova.com') => {
  if (!lowStockItems || lowStockItems.length === 0) return { success: true, empty: true };

  const itemsHtml = lowStockItems.map(item => `
    <tr style="border-bottom: 1px solid #e5e7eb;">
      <td style="padding: 10px; font-weight: bold; color: #1f2937;">${item.name}</td>
      <td style="padding: 10px; text-transform: uppercase; font-size: 12px; color: #6b7280;">${item.category}</td>
      <td style="padding: 10px; color: #dc2626; font-weight: bold;">${item.stock} ${item.unit || 'units'}</td>
      <td style="padding: 10px; color: #4b5563;">${item.threshold} ${item.unit || 'units'}</td>
      <td style="padding: 10px;">
        <span style="background-color: #fee2e2; color: #b91c1c; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">
          ${item.stock === 0 ? 'CRITICAL: OUT OF STOCK' : 'LOW STOCK ALERT'}
        </span>
      </td>
    </tr>
  `).join('');

  const mailOptions = {
    from: '"PizzaNova Inventory Alert" <inventory-alerts@pizzanovapizza.com>',
    to: process.env.ADMIN_EMAIL || adminEmail,
    subject: `🚨 [ACTION REQUIRED] Low Stock Alert: ${lowStockItems.length} Ingredients Below Threshold`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; padding: 24px; border: 1px solid #f87171; border-radius: 12px; background: #ffffff;">
        <div style="background: #ef4444; color: white; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
          <h2 style="margin: 0; font-size: 20px;">🚨 PizzaNova Automated Kitchen Stock Alert</h2>
          <p style="margin: 4px 0 0 0; opacity: 0.9; font-size: 14px;">Triggered by Automated Scheduled Inventory Monitor (node-cron)</p>
        </div>
        <p style="color: #374151; font-size: 15px;">Attention Kitchen Admin,</p>
        <p style="color: #374151; font-size: 15px;">The following pizza ingredients have fallen below their configured stock threshold. Please place vendor reorders immediately to avoid kitchen disruption.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; text-align: left; font-size: 14px;">
          <thead>
            <tr style="background: #f3f4f6;">
              <th style="padding: 10px; color: #374151;">Ingredient</th>
              <th style="padding: 10px; color: #374151;">Category</th>
              <th style="padding: 10px; color: #374151;">Current Stock</th>
              <th style="padding: 10px; color: #374151;">Threshold</th>
              <th style="padding: 10px; color: #374151;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div style="margin-top: 24px; text-align: center;">
          <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/admin" style="background-color: #ef4444; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">
            Open Admin Inventory Dashboard
          </a>
        </div>
        <p style="color: #9ca3af; font-size: 12px; margin-top: 24px; text-align: center;">Automated notification generated at ${new Date().toLocaleString()}</p>
      </div>
    `
  };

  try {
    const t = await getTransporter();
    const info = await t.sendMail(mailOptions);
    const previewUrl = nodemailer.getTestMessageUrl(info);

    const logEntry = {
      id: `mail_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      type: 'LOW_STOCK_ALERT',
      to: process.env.ADMIN_EMAIL || adminEmail,
      subject: mailOptions.subject,
      itemsCount: lowStockItems.length,
      items: lowStockItems.map(i => ({ name: i.name, stock: i.stock, threshold: i.threshold })),
      previewUrl: previewUrl || null,
      timestamp: new Date()
    };
    emailLogs.unshift(logEntry);

    console.log(`🚨 Low stock alert email sent to admin: ${adminEmail} (${lowStockItems.length} items low)`);
    if (previewUrl) console.log(`🔗 Alert email preview: ${previewUrl}`);

    return { success: true, previewUrl, itemsCount: lowStockItems.length };
  } catch (err) {
    console.error('Failed to send low stock alert:', err);
    return { success: false, error: err.message };
  }
};

exports.getEmailLogs = () => emailLogs;
