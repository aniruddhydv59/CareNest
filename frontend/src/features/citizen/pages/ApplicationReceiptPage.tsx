import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Badge,
  Breadcrumb,
  Button,
  EmptyState,
  LoadingState,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import type { SupportedLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import {
  citizenApi,
  type CitizenApplicationReceiptData,
} from '@/services/api/citizenApi';

function formatDateTime(iso: string | undefined, language: SupportedLanguage): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(parsed);
}

function formatInr(amount: number, language: SupportedLanguage): string {
  return new Intl.NumberFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Printable Scheme Application Receipt & Acknowledgement (`/dashboard/applications/:referenceId/receipt`).
 * Works dynamically for every scheme or plan added by Super Admin now or in the future.
 */
export function ApplicationReceiptPage() {
  const { referenceId = '' } = useParams<{ referenceId: string }>();
  const { language } = useLanguage();
  const isHi = language === 'hi';

  useDocumentTitle(
    isHi ? 'योजना आवेदन रसीद' : 'Scheme Application Receipt',
  );

  const [receipt, setReceipt] = useState<CitizenApplicationReceiptData | null>(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(referenceId));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!referenceId) {
      return;
    }
    let cancelled = false;
    citizenApi
      .getApplicationReceipt(referenceId)
      .then((res) => {
        if (!cancelled && res.success && res.data?.referenceId) {
          setReceipt(res.data);
          setErrorMsg(null);
        } else if (!cancelled) {
          setErrorMsg(res.error || null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg(
            isHi ? 'आवेदन रसीद लोड नहीं हो सकी।' : 'Could not load application receipt.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [referenceId, isHi]);

  if (isLoading) {
    return (
      <LoadingState
        title={isHi ? 'आवेदन रसीद लोड हो रही है…' : 'Loading application receipt…'}
      />
    );
  }

  if (!receipt) {
    return (
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: isHi ? 'डैशबोर्ड' : 'Dashboard', to: ROUTES.citizen.dashboard },
            { label: isHi ? 'मेरे आवेदन' : 'My Applications', to: '/dashboard/applications' },
            { label: isHi ? 'आवेदन रसीद' : 'Application Receipt' },
          ]}
        />
        <EmptyState
          icon={<FileText className="h-8 w-8 text-brand-700" />}
          title={isHi ? 'आवेदन रसीद उपलब्ध नहीं' : 'Application Receipt Unavailable'}
          description={
            errorMsg ||
            (isHi
              ? 'यह आवेदन रसीद आपके खाते के लिए उपलब्ध नहीं मिली।'
              : 'The requested scheme application receipt could not be found for your account.')
          }
          action={
            <Link
              to="/dashboard/applications"
              className="inline-flex min-h-11 items-center rounded-lg bg-brand-700 px-5 text-sm font-semibold text-ink-inverse hover:bg-brand-800"
            >
              {isHi ? 'मेरे आवेदन पर वापस जाएँ' : 'Back to My Applications'}
            </Link>
          }
        />
      </div>
    );
  }

  function handleDownloadReceipt(): void {
    if (!receipt) return;
    const html = `<!doctype html>
<html lang="${isHi ? 'hi' : 'en'}">
<head>
<meta charset="utf-8" />
<title>Swasth Bharat Yojna - ${receipt.receiptNumber}</title>
<style>
  body { font-family: Arial, sans-serif; margin: 32px; color: #0f172a; }
  .card { max-width: 720px; margin: 0 auto; border: 2px solid #0B1F3A; border-radius: 12px; overflow: hidden; }
  .header { background: #0B1F3A; color: #fff; padding: 20px 24px; display: flex; justify-content: space-between; align-items: center; }
  .body { padding: 24px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; }
  .box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; background: #f8fafc; }
  .label { font-size: 11px; text-transform: uppercase; color: #64748b; }
  .val { font-size: 14px; font-weight: 700; margin-top: 4px; }
</style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div>
        <div style="font-size:11px;letter-spacing:2px;color:#fcd34d;">SWASTH BHARAT YOJNA</div>
        <div style="font-size:20px;font-weight:700;">Scheme Registration Receipt</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:10px;color:#6ee7b7;">RECEIPT NO.</div>
        <div style="font-family:monospace;font-size:16px;font-weight:700;">${receipt.receiptNumber}</div>
      </div>
    </div>
    <div class="body">
      <div class="box" style="background:#eff6ff;border-color:#bfdbfe;">
        <div class="label">Approved Scheme / Plan</div>
        <div class="val">${receipt.schemeName} (${receipt.schemeId})</div>
        <div style="font-size:12px;color:#475569;margin-top:4px;">${receipt.categoryLabel} · Coverage: ${formatInr(receipt.coverageCapInr, language)}</div>
      </div>
      <div class="grid">
        <div class="box"><div class="label">Application Reference ID</div><div class="val">${receipt.referenceId}</div></div>
        <div class="box"><div class="label">Status</div><div class="val">APPROVED (REGISTRATION COMPLETE)</div></div>
        <div class="box"><div class="label">Beneficiary Name</div><div class="val">${receipt.beneficiaryName}</div></div>
        <div class="box"><div class="label">Registered Mobile</div><div class="val">${receipt.citizenMobile || '—'}</div></div>
        <div class="box"><div class="label">District &amp; State</div><div class="val">${[receipt.district, receipt.state].filter(Boolean).join(', ').replace(/_/g, ' ')}</div></div>
        <div class="box"><div class="label">Approved On</div><div class="val">${formatDateTime(receipt.approvedAt || receipt.submittedAt, language)}</div></div>
      </div>
      <p style="margin-top:20px;font-size:11px;color:#64748b;">Digitally generated by Swasth Bharat Yojna (swasthbharatyojna.com).</p>
    </div>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SwasthBharat-Receipt-${receipt.referenceId}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <Breadcrumb
          items={[
            { label: isHi ? 'डैशबोर्ड' : 'Dashboard', to: ROUTES.citizen.dashboard },
            { label: isHi ? 'मेरे आवेदन' : 'My Applications', to: '/dashboard/applications' },
            { label: receipt.referenceId },
          ]}
        />
      </div>

      <Section
        eyebrow={isHi ? 'योजना आवेदन प्रमाण' : 'Scheme Application Acknowledgement'}
        title={isHi ? 'योजना आवेदन रसीद' : 'Scheme Application Receipt'}
        headingLevel="h1"
        description={
          isHi
            ? 'आपके द्वारा जमा किए गए योजना आवेदन की आधिकारिक पावती रसीद। आप इसे प्रिंट या PDF के रूप में सेव कर सकते हैं।'
            : 'Official acknowledgement receipt for your submitted scheme application. Print or save as PDF for your records.'
        }
        actions={
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Button
              variant="outline"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={handleDownloadReceipt}
            >
              {isHi ? 'डाउनलोड करें' : 'Download Receipt'}
            </Button>
            <Button
              variant="primary"
              leftIcon={<Printer className="h-4 w-4" />}
              onClick={() => window.print()}
            >
              {isHi ? 'रसीद प्रिंट करें' : 'Print Receipt'}
            </Button>
          </div>
        }
        surface="card"
        spacing="lg"
      >
        <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border-2 border-[#0B1F3A] bg-white shadow-md print:max-w-none print:shadow-none">
          <div className="flex h-2 w-full">
            <div className="flex-1 bg-[#FF9933]" />
            <div className="flex-1 bg-white" />
            <div className="flex-1 bg-[#138808]" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0B1F3A] px-6 py-5 text-white">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-300/60 bg-white/10 text-amber-300">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
                  {isHi ? 'स्वस्थ भारत योजना' : 'SWASTH BHARAT YOJNA'}
                </p>
                <h2 className="text-lg font-bold tracking-tight text-white">
                  {isHi ? 'योजना आवेदन पावती रसीद' : 'Scheme Application Receipt'}
                </h2>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/60 px-4 py-2 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                {isHi ? 'रसीद संख्या (RECEIPT NO.)' : 'RECEIPT NO.'}
              </p>
              <p className="font-mono text-sm font-bold tracking-wider text-white sm:text-base">
                {receipt.receiptNumber}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-6 py-3">
            <div className="flex items-center gap-2">
              <Badge variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                {receipt.status.replace(/_/g, ' ').toUpperCase()}
              </Badge>
              <span className="font-mono text-xs font-semibold text-slate-700">
                {receipt.referenceId}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-600">
              {receipt.categoryLabel} · {formatInr(receipt.coverageCapInr, language)}{' '}
              {isHi ? 'कवरेज' : 'Coverage'}
            </p>
          </div>

          <div className="space-y-5 p-6 text-slate-900">
            <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-700">
                {isHi ? 'आवेदित योजना / प्लान' : 'Applied Scheme / Plan'}
              </p>
              <p className="mt-1 text-base font-bold text-slate-900">{receipt.schemeName}</p>
              <p className="mt-0.5 font-mono text-xs text-slate-600">
                {isHi ? 'योजना कोड:' : 'Scheme Code:'} {receipt.schemeId}
              </p>
              {receipt.summary && (
                <p className="mt-1.5 text-xs text-slate-600">{receipt.summary}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  {isHi ? 'लाभार्थी / आवेदक का नाम' : 'Beneficiary / Applicant'}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {receipt.beneficiaryName}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  {isHi ? 'पंजीकृत मोबाइल' : 'Registered Mobile'}
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                  {receipt.citizenMobile || '—'}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  {isHi ? 'जिला और राज्य' : 'District & State'}
                </p>
                <p className="mt-1 text-sm font-semibold capitalize text-slate-900">
                  {[
                    receipt.district?.replace(/_/g, ' '),
                    receipt.state?.replace(/_/g, ' '),
                  ]
                    .filter(Boolean)
                    .join(', ') || '—'}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                  {isHi ? 'आवेदन जमा करने की तिथि' : 'Submission Date & Time'}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {formatDateTime(receipt.submittedAt, language)}
                </p>
              </div>
            </div>

            {receipt.attachedDocuments.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  {isHi ? 'संलग्न दस्तावेज़' : 'Attached Verification Documents'}
                </h3>
                <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 text-xs">
                  {receipt.attachedDocuments.map((doc) => (
                    <li
                      key={doc.documentId}
                      className="flex items-center justify-between gap-3 px-3 py-2"
                    >
                      <span className="font-medium text-slate-800">{doc.documentName}</span>
                      <span className="font-mono text-[11px] uppercase text-slate-500">
                        {doc.status.replace(/_/g, ' ')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs text-slate-500">
              <p>
                {isHi
                  ? 'स्वस्थ भारत योजना (swasthbharatyojna.com) द्वारा जारी डिजिटल आवेदन पावती।'
                  : 'Digitally generated application acknowledgement by Swasth Bharat Yojna (swasthbharatyojna.com).'}
              </p>
              <p className="font-mono font-semibold text-slate-700">
                {receipt.referenceId}
              </p>
            </div>
          </div>
        </div>
      </Section>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Link
          to="/dashboard/applications"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{isHi ? 'मेरे आवेदन पर वापस जाएँ' : 'Back to My Applications'}</span>
        </Link>
        <Link
          to={ROUTES.citizen.dashboard}
          className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
        >
          {isHi ? 'डैशबोर्ड पर जाएँ' : 'Go to Dashboard'}
        </Link>
      </div>
    </div>
  );
}
