import { Injectable, Logger, Optional } from '@nestjs/common';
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
  private readonly logger = new Logger(ContactMailService.name);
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

  private async sendViaWebhook(
    webhookUrl: string,
    to: string,
    subject: string,
    textBody: string,
    htmlBody: string,
    payload: ContactInquiryEmailPayload,
  ): Promise<ContactMailSendResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to,
          replyTo: payload.email,
          subject,
          text: textBody,
          html: htmlBody,
          inquiryId: payload.inquiryId,
          fullName: payload.fullName,
          email: payload.email,
          mobileNumber: payload.mobileNumber || '',
          topic: payload.topic,
          message: payload.message,
          createdAt: (payload.createdAt ?? new Date()).toISOString(),
        }),
        redirect: 'follow',
        signal: controller.signal,
      });

      if (!response.ok) {
        this.logger.warn(
          `[CONTACT_MAIL] Webhook returned HTTP ${response.status}`,
        );
        return { sent: false, reason: `webhook_http_${response.status}` };
      }

      return { sent: true, messageId: `webhook_${payload.inquiryId}` };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`[CONTACT_MAIL] Webhook send failed: ${msg}`);
      return { sent: false, reason: 'webhook_send_failed' };
    } finally {
      clearTimeout(timer);
    }
  }

  private async sendViaResend(
    apiKey: string,
    from: string,
    to: string,
    replyTo: string,
    subject: string,
    text: string,
    html: string,
  ): Promise<ContactMailSendResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: replyTo,
          subject,
          text,
          html,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        this.logger.warn(
          `[CONTACT_MAIL] Resend API returned HTTP ${response.status}`,
        );
        return { sent: false, reason: `resend_http_${response.status}` };
      }

      const data = (await response.json().catch(() => ({}))) as {
        id?: string;
      };
      return { sent: true, messageId: data.id };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`[CONTACT_MAIL] Resend send failed: ${msg}`);
      return { sent: false, reason: 'resend_send_failed' };
    } finally {
      clearTimeout(timer);
    }
  }

  async sendInquiryNotification(
    payload: ContactInquiryEmailPayload,
  ): Promise<ContactMailSendResult> {
    if (this.readEnv('NODE_ENV') === 'test') {
      return { sent: false, reason: 'test_env' };
    }

    const to = this.readEnv('CONTACT_NOTIFY_EMAIL') || DEFAULT_NOTIFY_EMAIL;
    const safeName = payload.fullName.replace(/[\r\n]+/g, ' ').trim();
    const safeTopic = payload.topic.replace(/[\r\n]+/g, ' ').trim();
    const subject = `[Swasth Bharat Yojna Inquiry] ${safeTopic} — ${safeName}`;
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

    // 1. Prefer HTTPS Webhook (e.g. Google Apps Script Web App — never blocked by Render)
    const webhookUrl = this.readEnv('CONTACT_WEBHOOK_URL');
    if (webhookUrl) {
      return this.sendViaWebhook(
        webhookUrl,
        to,
        subject,
        textBody,
        htmlBody,
        payload,
      );
    }

    // 2. Next prefer Resend HTTPS API (port 443)
    const resendKey = this.readEnv('RESEND_API_KEY');
    if (resendKey) {
      const resendFrom =
        this.readEnv('SMTP_FROM') ||
        'Swasth Bharat Yojna <onboarding@resend.dev>';
      return this.sendViaResend(
        resendKey,
        resendFrom,
        to,
        payload.email,
        subject,
        textBody,
        htmlBody,
      );
    }

    // 3. Fallback to SMTP (note: Render Free Tier blocks outbound SMTP ports 25/465/587)
    const transporter = this.getTransporter();
    if (!transporter) {
      return { sent: false, reason: 'mail_not_configured' };
    }

    const smtpUser = this.readEnv('SMTP_USER');
    const from =
      this.readEnv('SMTP_FROM') || `Swasth Bharat Yojna <${smtpUser}>`;

    try {
      const info = await transporter.sendMail({
        from,
        to,
        replyTo: payload.email,
        subject,
        text: textBody,
        html: htmlBody,
      });
      return {
        sent: true,
        messageId: typeof info?.messageId === 'string' ? info.messageId : undefined,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`[CONTACT_MAIL] SMTP send failed: ${msg}`);
      return { sent: false, reason: 'smtp_send_failed' };
    }
  }
}
