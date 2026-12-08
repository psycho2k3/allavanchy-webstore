const transporter = require("../config/mailer");

const isMailConfigured = () =>
    Boolean(process.env.CONTACT_EMAIL_USER && process.env.CONTACT_EMAIL_APP_PASSWORD);

// Sends one plain-text email from the store mailbox. Throws when email is not
// configured or sending fails, so callers decide whether that is fatal.
const sendOrderEmail = async ({ to, subject, text }) => {
    if (!isMailConfigured()) {
        throw new Error("Email is not configured");
    }

    await transporter.sendMail({
        from: `ALLAVANCHY <${process.env.CONTACT_EMAIL_USER}>`,
        to,
        subject,
        text
    });
};

module.exports = {
    isMailConfigured,
    sendOrderEmail
};
