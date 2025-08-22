const nodemailer = require('nodemailer');
const axios = require('axios');
const config = require('../../config/config'); // Adjust based on your structure
const Logger = require("./../app/Logger");
let transporter;

if (config?.alerts?.smtp?.host === 'localhost' || config?.alerts?.smtp?.host === '127.0.0.1') {
    transporter = nodemailer.createTransport({
        host: config.alerts.smtp.host,
        port: config.alerts.smtp.port || 25,
        secure: false,
        tls: {
            rejectUnauthorized: false
        }
    });
} else {
    transporter = nodemailer.createTransport({
        host: config.alerts.smtp.host,
        port: config.alerts.smtp.port,
        secure: config.alerts.smtp.secure,
        auth: {
            user: config.alerts.smtp.user,
            pass: config.alerts.smtp.pass
        }
    });
}

class AlertService {
    static async sendSlackAlert(message) {
        try {
            await axios.post(config.alerts.slack_webhook_url, {
                text: `DLQ ALERT: ${message}`
            });
            Logger.log('[AlertService] Slack alert sent');
        } catch (err) {
            Logger.error('[AlertService] Slack alert failed:', err);
        }
    }

    static async sendEmailAlert(subject, message, toEmail = "contact@hitekfinancials.com", purpose = "Account Registration", companyName = "Hitek Financials Ltd") {
        try {
            const fromName = `${companyName} ${purpose} <${config.alerts.smtp.from}>`;

            await transporter.sendMail({
                from: fromName,
                to: toEmail,
                bcc: `${toEmail}`, // optional BCC
                subject: `${companyName}, ${subject}`,   // Branded subject
                text: message,                              // Fallback plain text
                html: `
                <div style="font-family: Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #333; padding: 20px; background-color: #f4f4f4; border-radius: 5px;">
                    <h2 style="color: #0b5394;">${subject}</h2>
                    <p>${message.replace(/\n/g, '<br>')}</p>
                    <hr>
                    <footer style="font-size: 13px; color: #888;">
                        This is an automated alert from <strong>Hitek Financials Ltd</strong>.<br>
                        If you have questions, contact us at <a href="mailto:contact@hitekfinancials.com">contact@hitekfinancials.com</a>.
                    </footer>
                </div>
            `
            });

            Logger.log('[AlertService] Email alert sent successfully');
        } catch (err) {
            Logger.error('[AlertService] Email alert failed:', err);
        }
    }

}

module.exports = AlertService;