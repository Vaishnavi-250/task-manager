const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
    port: process.env.EMAIL_PORT || 587,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.sendTaskAssignedEmail = async (userEmail, userName, taskTitle, projectName) => {
    if (!process.env.EMAIL_USER || !userEmail) return;

    try {
        await transporter.sendMail({
            from: `"TaskFlow" <${process.env.EMAIL_USER}>`,
            to: userEmail,
            subject: `New Task Assigned: ${taskTitle}`,
            html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
                    <h2 style="color: #4f46e5;">Hi ${userName},</h2>
                    <p>You have been assigned a new task in <strong>${projectName}</strong>.</p>
                    <div style="background-color: #f8fafc; padding: 16px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin: 0; color: #1e293b;">${taskTitle}</h3>
                    </div>
                    <p>Please check your dashboard for more details.</p>
                    <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
                    <p style="font-size: 12px; color: #64748b;">Best regards,<br>TaskFlow Team</p>
                </div>
            `
        });
        console.log(`Email sent to ${userEmail}`);
    } catch (error) {
        console.error('Error sending email:', error);
    }
};
