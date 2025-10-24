import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT ?? 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || !pass) {
      this.logger.warn('SMTP env vars missing. Emails will be logged but not sent.');
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: user && pass ? { user, pass } : undefined,
    });
  }

  async sendEmailVerification(to: string, verifyUrl: string) {
    const from = process.env.EMAIL_FROM ?? 'no-reply@industriasp.local';
    const subject = 'Verifica tu correo electrónico';
    const html = `
      <p>Gracias por registrarte en IndustriaSP.</p>
      <p>Para completar tu registro y activar tu cuenta, por favor verifica tu correo:</p>
      <p><a href="${verifyUrl}">Verificar mi correo</a></p>
      <p>Si no solicitaste este registro, ignora este mensaje.</p>
    `;

    try {
      if (!this.transporter) {
        this.logger.log(`Email de verificación (NO enviado). To: ${to}, Url: ${verifyUrl}`);
        return { queued: false };
      }
      const info = await this.transporter.sendMail({ from, to, subject, html });
      this.logger.log(`Verification email sent: ${info.messageId}`);
      return { queued: true };
    } catch (err) {
      this.logger.error('Error sending verification email', err);
      return { queued: false, error: String(err) };
    }
  }
}