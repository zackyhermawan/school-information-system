import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.SMTP_USER, 
        pass: process.env.SMTP_PASS, 
    },
});

export const sendEmail = async (to: string, subject: string, htmlContent: string) => {
    try {
        await transporter.sendMail({
            from: `"Sistem Akademik Sekolah" <${process.env.SMTP_USER}>`,
            to,
            subject,
            html: htmlContent,
        });

        console.log(`Email berhasil dikirim ke: ${to}`);
    } catch (error) {
        console.error('Gagal mengirim email:', error);
        throw new Error('Gagal mengirimkan email pemberitahuan password baru.');
    }
};