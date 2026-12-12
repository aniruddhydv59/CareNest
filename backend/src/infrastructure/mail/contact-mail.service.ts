import { Injectable, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

export interface ContactInquiryEmailPayload {
  readonly inquiryId: string;
  readonly fullName: string;
  readonly email: string;
  readonly mobileNumber?: string;
  readonly topic: string;
  readonly message: string;
  readonly createdAt?: Date;
}

export interface ContactMailSendResult {
  readonly sent: boolean;
  readonly messageId?: string;
  readonly reason?: string;
}

const DEFAULT_NOTIFY_EMAIL = 'support.sbyhealthservices@gmail.com';

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

@Injectable()
export class ContactMailService {
  private transporter: Transporter | null = null;

  constructor(@Optional() private readonly configService?: ConfigService) {}

  private readEnv(key: string): string {
    return (
      this.configService?.get<string>(key) ??
      process.env[key] ??
      ''
    ).trim();
  }

  private getTransporter(): Transporter | null {
    if (this.transporter) {
      return this.transporter;
    }

    const user = this.readEnv('SMTP_USER');
    const pass = this.readEnv('SMTP_PASS');
    if (!user || !pass) {
      return null;
    }

    const host = this.readEnv('SMTP_HOST') || 'smtp.gmail.com';
    const portRaw = Number(this.readEnv('SMTP_PORT') || '465');
    const port = Number.isFinite(portRaw) && portRaw > 0 ? portRaw : 465;
    const secureEnv = this.readEnv('SMTP_SECURE').toLowerCase();
    const secure = secureEnv ? secureEnv !== 'false' : port === 465;

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

    return this.transporter;
  }

  async sendInquiryNotification(
    payload: ContactInquiryEmailPayload,
  ): Promise<ContactMailSendResult> {
    if (this.readEnv('NODE_ENV') === 'test') {
      return { sent: false, reason: 'test_env' };
    }

    const transporter = this.getTransporter();
    if (!transporter) {
      return { sent: false, reason: 'smtp_not_configured' };
    }

    const to = this.readEnv('CONTACT_NOTIFY_EMAIL') || DEFAULT_NOTIFY_EMAIL;
    const smtpUser = this.readEnv('SMTP_USER');
    const from =
      this.readEnv('SMTP_FROM') || `Swasth Bharat Yojna <${smtpUser}>`;

    const safeName = payload.fullName.replace(/[\r\n]+/g, ' ').trim();
    const safeTopic = payload.topic.replace(/[\r\n]+/g, ' ').trim();
    const timestampIso = (payload.createdAt ?? new Date()).toISOString();

    const textBody = [
      'New Contact Inquiry — Swasth Bharat Yojna',
      `Inquiry ID: ${payload.inquiryId}`,
      `Topic: ${safeTopic}`,
      `Full Name: ${safeName}`,
      `Email: ${payload.email}`,
      `Mobile: ${payload.mobileNumber || 'Not provided'}`,
      `Submitted At: ${timestampIso}`,
      '',
      'Message:',
      payload.message,
    ].join('\n');

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; color: #102a43; line-height: 1.5;">
        <h2 style="margin-bottom: 12px; color: #0f2547;">New Contact Inquiry — Swasth Bharat Yojna</h2>
        <table style="border-collapse: collapse; width: 100%; max-width: 600px;">
          <tr><td style="padding: 6px 8px; font-weight: bold;">Inquiry ID</td><td style="padding: 6px 8px;">${escapeHtml(payload.inquiryId)}</td></tr>
          <tr><td style="padding: 6px 8px; font-weight: bold;">Topic</td><td style="padding: 6px 8px;">${escapeHtml(safeTopic)}</td></tr>
          <tr><td style="padding: 6px 8px; font-weight: bold;">Full Name</td><td style="padding: 6px 8px;">${escapeHtml(safeName)}</td></tr>
          <tr><td style="padding: 6px 8px; font-weight: bold;">Email</td><td style="padding: 6px 8px;">${escapeHtml(payload.email)}</td></tr>
          <tr><td style="padding: 6px 8px; font-weight: bold;">Mobile</td><td style="padding: 6px 8px;">${escapeHtml(payload.mobileNumber || 'Not provided')}</td></tr>
          <tr><td style="padding: 6px 8px; font-weight: bold;">Submitted At</td><td style="padding: 6px 8px;">${escapeHtml(timestampIso)}</td></tr>
        </table>
        <h3 style="margin-top: 16px; margin-bottom: 6px; color: #0f2547;">Message</h3>
        <p style="white-space: pre-wrap; background: #f4f7fb; padding: 12px; border-radius: 6px;">${escapeHtml(payload.message)}</p>
      </div>
    `;

    try {
      const info = await transporter.sendMail({
        from,
        to,
        replyTo: payload.email,
        subject: `[Swasth Bharat Yojna Inquiry] ${safeTopic} — ${safeName}`,
        text: textBody,
        html: htmlBody,
      });
      return {
        sent: true,
        messageId: typeof info?.messageId === 'string' ? info.messageId : undefined,
      };
    } catch {
      return { sent: false, reason: 'smtp_send_failed' };
    }
  }
}
