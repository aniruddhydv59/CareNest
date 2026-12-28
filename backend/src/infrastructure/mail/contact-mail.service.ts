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
  readonly userConfirmationSent?: boolean;
  readonly messageId?: string;
  readonly reason?: string;
}

interface EmailMessage {
  readonly to: string;
  readonly replyTo: string;
  readonly subject: string;
  readonly text: string;
  readonly html: string;
}

const DEFAULT_NOTIFY_EMAIL = 'support.sbyhealthservices@gmail.com';

const TOPIC_LABELS: Record<string, string> = {
  plans: 'Insurance Plans & Comparison',
  schemes: 'Health Schemes',
  verification: '₹50 Profile Verification & 30-Day Window',
  security_compliance: 'Security, Privacy & Compliance',
  general: 'General Platform Question',
};

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTopicLabel(topic: string): string {
  return TOPIC_LABELS[topic] ?? topic;
}

function formatReadableDate(date: Date): string {
  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function buildAdminEmailHtml(
  payload: ContactInquiryEmailPayload,
  topicLabel: string,
  formattedTime: string,
): string {
  const safeName = escapeHtml(payload.fullName);
  const safeEmail = escapeHtml(payload.email);
  const safeMobile = escapeHtml(payload.mobileNumber || 'Not provided');
  const safeId = escapeHtml(payload.inquiryId);
  const safeTopic = escapeHtml(topicLabel);
  const safeMessage = escapeHtml(payload.message);

  return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#ffffff;border-radius:8px;border:1px solid #cbd5e1;border-top:4px solid #1e3a8a;">
          <tr>
            <td style="padding:20px 24px;border-bottom:1px solid #e2e8f0;">
              <p style="margin:0;font-size:12px;font-weight:700;color:#1e3a8a;">Swasth Bharat Yojna — Support Desk</p>
              <h1 style="margin:6px 0 0;font-size:18px;font-weight:700;color:#0f172a;">New Citizen Inquiry (${safeId})</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background-color:#f8fafc;border:1px solid #e2e8f0;">
                <tr>
                  <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#475569;width:120px;border-bottom:1px solid #e2e8f0;">Full Name</td>
                  <td style="padding:9px 12px;font-size:14px;font-weight:600;color:#0f172a;border-bottom:1px solid #e2e8f0;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#475569;border-bottom:1px solid #e2e8f0;">Email</td>
                  <td style="padding:9px 12px;font-size:14px;color:#1d4ed8;border-bottom:1px solid #e2e8f0;"><a href="mailto:${safeEmail}" style="color:#1d4ed8;text-decoration:none;">${safeEmail}</a></td>
                </tr>
                <tr>
                  <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#475569;border-bottom:1px solid #e2e8f0;">Mobile</td>
                  <td style="padding:9px 12px;font-size:14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${safeMobile}</td>
                </tr>
                <tr>
                  <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#475569;border-bottom:1px solid #e2e8f0;">Topic</td>
                  <td style="padding:9px 12px;font-size:14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${safeTopic}</td>
                </tr>
                <tr>
                  <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#475569;">Received (IST)</td>
                  <td style="padding:9px 12px;font-size:13px;color:#334155;">${escapeHtml(formattedTime)}</td>
                </tr>
              </table>

              <p style="margin:18px 0 6px;font-size:12px;font-weight:700;color:#475569;">Message</p>
              <div style="background-color:#f8fafc;border-left:3px solid #1e3a8a;padding:12px 14px;font-size:14px;line-height:1.6;color:#1e293b;white-space:pre-wrap;">${safeMessage}</div>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;padding:12px 24px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
              Reply directly to this email to respond to ${safeName} (${safeEmail}).
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildUserConfirmationHtml(
  payload: ContactInquiryEmailPayload,
  topicLabel: string,
  formattedTime: string,
  supportEmail: string,
): string {
  const safeName = escapeHtml(payload.fullName);
  const safeId = escapeHtml(payload.inquiryId);
  const safeTopic = escapeHtml(topicLabel);
  const safeMessage = escapeHtml(payload.message);
  const safeSupport = escapeHtml(supportEmail);

  return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#ffffff;border-radius:8px;border:1px solid #cbd5e1;border-top:4px solid #1e3a8a;">
          <tr>
            <td style="padding:20px 24px;border-bottom:1px solid #e2e8f0;">
              <p style="margin:0;font-size:12px;font-weight:700;color:#1e3a8a;">Swasth Bharat Yojna — Citizen Support</p>
              <h1 style="margin:6px 0 0;font-size:18px;font-weight:700;color:#0f172a;">Inquiry Confirmation</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 24px;">
              <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#0f172a;">
                Dear <strong>${safeName}</strong>,
              </p>
              <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">
                Thank you for contacting Swasth Bharat Yojna. We have received your inquiry and our support team will review and respond to you shortly.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background-color:#f8fafc;border:1px solid #e2e8f0;">
                <tr>
                  <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#475569;width:120px;border-bottom:1px solid #e2e8f0;">Reference ID</td>
                  <td style="padding:9px 12px;font-size:14px;font-weight:700;color:#065f46;border-bottom:1px solid #e2e8f0;">${safeId}</td>
                </tr>
                <tr>
                  <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#475569;border-bottom:1px solid #e2e8f0;">Topic</td>
                  <td style="padding:9px 12px;font-size:14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${safeTopic}</td>
                </tr>
                <tr>
                  <td style="padding:9px 12px;font-size:12px;font-weight:600;color:#475569;">Submitted (IST)</td>
                  <td style="padding:9px 12px;font-size:13px;color:#334155;">${escapeHtml(formattedTime)}</td>
                </tr>
              </table>

              <p style="margin:16px 0 6px;font-size:12px;font-weight:700;color:#475569;">Your Message</p>
              <div style="background-color:#f8fafc;border-left:3px solid #1e3a8a;padding:12px 14px;font-size:13px;line-height:1.6;color:#334155;white-space:pre-wrap;">${safeMessage}</div>

              <p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:#475569;">
                Support Hours: Monday–Saturday, 9:00 AM – 6:00 PM IST.<br />
                Support Email: <a href="mailto:${safeSupport}" style="color:#1d4ed8;text-decoration:none;">${safeSupport}</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;padding:12px 24px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
              Swasth Bharat Yojna — Independent Healthcare &amp; Insurance Assistance Platform
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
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
    msg: EmailMessage,
    payload: ContactInquiryEmailPayload,
  ): Promise<ContactMailSendResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: msg.to,
          replyTo: msg.replyTo,
          subject: msg.subject,
          text: msg.text,
          html: msg.html,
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
      const errMsg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`[CONTACT_MAIL] Webhook send failed: ${errMsg}`);
      return { sent: false, reason: 'webhook_send_failed' };
    } finally {
      clearTimeout(timer);
    }
  }

  private async sendViaResend(
    apiKey: string,
    from: string,
    msg: EmailMessage,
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
          to: [msg.to],
          reply_to: msg.replyTo,
          subject: msg.subject,
          text: msg.text,
          html: msg.html,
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
      const errMsg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`[CONTACT_MAIL] Resend send failed: ${errMsg}`);
      return { sent: false, reason: 'resend_send_failed' };
    } finally {
      clearTimeout(timer);
    }
  }

  private async dispatchMessage(
    msg: EmailMessage,
    payload: ContactInquiryEmailPayload,
  ): Promise<ContactMailSendResult> {
    const webhookUrl = this.readEnv('CONTACT_WEBHOOK_URL');
    if (webhookUrl) {
      return this.sendViaWebhook(webhookUrl, msg, payload);
    }

    const resendKey = this.readEnv('RESEND_API_KEY');
    if (resendKey) {
      const resendFrom =
        this.readEnv('SMTP_FROM') ||
        'Swasth Bharat Yojna <onboarding@resend.dev>';
      return this.sendViaResend(resendKey, resendFrom, msg);
    }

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
        to: msg.to,
        replyTo: msg.replyTo,
        subject: msg.subject,
        text: msg.text,
        html: msg.html,
      });
      return {
        sent: true,
        messageId:
          typeof info?.messageId === 'string' ? info.messageId : undefined,
      };
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`[CONTACT_MAIL] SMTP send failed: ${errMsg}`);
      return { sent: false, reason: 'smtp_send_failed' };
    }
  }

  async sendInquiryNotification(
    payload: ContactInquiryEmailPayload,
  ): Promise<ContactMailSendResult> {
    if (this.readEnv('NODE_ENV') === 'test') {
      return { sent: false, userConfirmationSent: false, reason: 'test_env' };
    }

    const supportEmail =
      this.readEnv('CONTACT_NOTIFY_EMAIL') || DEFAULT_NOTIFY_EMAIL;
    const safeName = payload.fullName.replace(/[\r\n]+/g, ' ').trim();
    const topicLabel = formatTopicLabel(
      payload.topic.replace(/[\r\n]+/g, ' ').trim(),
    );
    const createdAt = payload.createdAt ?? new Date();
    const formattedTime = formatReadableDate(createdAt);

    const adminMessage: EmailMessage = {
      to: supportEmail,
      replyTo: payload.email,
      subject: `[Swasth Bharat Yojna Inquiry] ${topicLabel} — ${safeName}`,
      text: [
        'New Citizen Inquiry — Swasth Bharat Yojna',
        `Reference ID: ${payload.inquiryId}`,
        `Topic: ${topicLabel}`,
        `Full Name: ${safeName}`,
        `Email: ${payload.email}`,
        `Mobile: ${payload.mobileNumber || 'Not provided'}`,
        `Received (IST): ${formattedTime}`,
        '',
        'Message:',
        payload.message,
      ].join('\n'),
      html: buildAdminEmailHtml(payload, topicLabel, formattedTime),
    };

    const userMessage: EmailMessage = {
      to: payload.email,
      replyTo: supportEmail,
      subject: `We Received Your Inquiry (${payload.inquiryId}) — Swasth Bharat Yojna`,
      text: [
        `Dear ${safeName},`,
        '',
        'Thank you for contacting Swasth Bharat Yojna. We have received your inquiry and our support team will respond shortly.',
        `Reference ID: ${payload.inquiryId}`,
        `Topic: ${topicLabel}`,
        `Submitted (IST): ${formattedTime}`,
        '',
        'Your Message:',
        payload.message,
        '',
        `Support Hours: Monday–Saturday, 9:00 AM – 6:00 PM IST`,
        `Support Email: ${supportEmail}`,
      ].join('\n'),
      html: buildUserConfirmationHtml(
        payload,
        topicLabel,
        formattedTime,
        supportEmail,
      ),
    };

    const [adminResult, userResult] = await Promise.all([
      this.dispatchMessage(adminMessage, payload),
      this.dispatchMessage(userMessage, payload),
    ]);

    return {
      sent: adminResult.sent,
      userConfirmationSent: userResult.sent,
      messageId: adminResult.messageId,
      reason: adminResult.reason,
    };
  }

  async sendApplicationStatusEmail(payload: {
    toEmail: string;
    citizenName: string;
    referenceId: string;
    schemeName: string;
    status: string;
    reason?: string;
  }): Promise<{ sent: boolean; reason?: string }> {
    const transporter = this.getTransporter();
    if (!transporter || !payload.toEmail) {
      return { sent: false, reason: 'mail_not_configured' };
    }

    const from =
      this.configService?.get<string>('SMTP_FROM') ||
      this.configService?.get<string>('SMTP_USER') ||
      DEFAULT_NOTIFY_EMAIL;
    const safeName = escapeHtml(payload.citizenName || 'Citizen');
    const safeRef = escapeHtml(payload.referenceId);
    const safeScheme = escapeHtml(payload.schemeName);
    const safeStatus = escapeHtml(payload.status.replace(/_/g, ' ').toUpperCase());
    const safeReason = payload.reason ? escapeHtml(payload.reason) : '';

    const subject =
      payload.status === 'approved'
        ? `Application Approved (${payload.referenceId}) — Swasth Bharat Yojna`
        : payload.status === 'additional_documents_required'
          ? `Action Required: Additional Document Needed (${payload.referenceId})`
          : `Application Status Update (${payload.referenceId}) — Swasth Bharat Yojna`;

    const actionLink =
      payload.status === 'approved'
        ? `https://www.swasthbharatyojna.com/dashboard/applications/${encodeURIComponent(payload.referenceId)}/receipt`
        : 'https://www.swasthbharatyojna.com/dashboard/applications';

    const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#ffffff;border-radius:8px;border:1px solid #cbd5e1;border-top:4px solid #0B1F3A;">
          <tr>
            <td style="padding:20px 24px;border-bottom:1px solid #e2e8f0;">
              <p style="margin:0;font-size:12px;font-weight:700;color:#0B1F3A;">Swasth Bharat Yojna</p>
              <h1 style="margin:6px 0 0;font-size:18px;font-weight:700;color:#0f172a;">Scheme Application Update (${safeRef})</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 24px;font-size:14px;line-height:1.6;">
              <p style="margin:0 0 12px;">Dear ${safeName},</p>
              <p style="margin:0 0 12px;">Your application for <strong>${safeScheme}</strong> (Reference: <strong>${safeRef}</strong>) has been updated to: <strong>${safeStatus}</strong>.</p>
              ${safeReason ? `<p style="margin:0 0 12px;padding:10px 12px;background:#f8fafc;border-left:3px solid #1e3a8a;"><strong>Officer Note:</strong> ${safeReason}</p>` : ''}
              <p style="margin:16px 0 0;">
                <a href="${actionLink}" style="display:inline-block;padding:10px 18px;background-color:#0B1F3A;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;font-size:13px;">
                  ${payload.status === 'approved' ? 'View &amp; Print Scheme Receipt' : 'View Application Status'}
                </a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    try {
      await transporter.sendMail({
        from,
        to: payload.toEmail,
        subject,
        text: `Dear ${payload.citizenName || 'Citizen'}, your application ${payload.referenceId} for ${payload.schemeName} is now ${payload.status.replace(/_/g, ' ')}. ${payload.reason ? `Note: ${payload.reason}` : ''} Visit: ${actionLink}`,
        html,
      });
      return { sent: true };
    } catch (err) {
      this.logger.warn(
        `Failed to send application status email for ${payload.referenceId}: ${(err as Error).message}`,
      );
      return { sent: false, reason: 'smtp_error' };
    }
  }
}
