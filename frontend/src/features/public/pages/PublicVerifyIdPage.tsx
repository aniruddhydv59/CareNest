import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { CheckCircle2, Printer, Search, ShieldCheck, XCircle } from 'lucide-react';
import { Badge, Button, Card, Input, LoadingState, Section } from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import { catalogApi, type PublicVerifyIdResult } from '@/services/api/catalogApi';

export function PublicVerifyIdPage() {
  const { language } = useLanguage();
  const isHi = language === 'hi';
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';

  useDocumentTitle(isHi ? 'आईडी और रसीद सत्यापन' : 'Verify Insurance ID & Receipt');

  const [inputId, setInputId] = useState(initialId);
  const [result, setResult] = useState<PublicVerifyIdResult | null>(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(initialId));

  const runVerify = useCallback(async (targetId: string) => {
    const trimmed = targetId.trim().toUpperCase();
    if (!trimmed) {
      setResult(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const res = await catalogApi.verifyPublicId(trimmed);
      if (res.success && res.data) {
        setResult(res.data);
      } else {
        setResult({ valid: false, id: trimmed });
      }
    } catch {
      setResult({ valid: false, id: trimmed });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const trimmed = initialId.trim().toUpperCase();
    if (!trimmed) return;
    let cancelled = false;
    catalogApi
      .verifyPublicId(trimmed)
      .then((res) => {
        if (!cancelled) {
          setResult(
            res.success && res.data ? res.data : { valid: false, id: trimmed },
          );
        }
      })
      .catch(() => {
        if (!cancelled) setResult({ valid: false, id: trimmed });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialId]);

  function handleSubmit(event: FormEvent): void {
    event.preventDefault();
    const trimmed = inputId.trim().toUpperCase();
    if (!trimmed) return;
    setSearchParams({ id: trimmed });
    void runVerify(trimmed);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <Section
        eyebrow={isHi ? 'सार्वजनिक सत्यापन' : 'Public Verification'}
        title={isHi ? 'बीमा कार्ड / रसीद सत्यापित करें' : 'Verify Insurance Card or Receipt ID'}
        headingLevel="h1"
        description={
          isHi
            ? 'कार्ड या रसीद पर दिया गया QR कोड स्कैन करें या आईडी दर्ज करके उसकी वैधता जांचें।'
            : 'Verify the authenticity of a Swasth Bharat Yojna ₹5 Lakh Insurance Card (SBY-5L-...) or Scheme Receipt (REC-CN-APP-...).'
        }
        surface="card"
        spacing="lg"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              id="verify-public-id-input"
              label={isHi ? 'बीमा आईडी या रसीद संख्या' : 'Insurance ID or Receipt Number'}
              placeholder="e.g. SBY-5L-2026-XXXXXX or REC-CN-APP-2026-XXXXXX"
              value={inputId}
              onChange={(e) => setInputId(e.target.value)}
            />
          </div>
          <Button type="submit" variant="primary" leftIcon={<Search className="h-4 w-4" />}>
            {isHi ? 'सत्यापित करें' : 'Verify Now'}
          </Button>
        </form>

        <div className="mt-6">
          {isLoading ? (
            <LoadingState title={isHi ? 'सत्यापन हो रहा है…' : 'Checking registry…'} />
          ) : result ? (
            result.valid ? (
              <Card padding="lg" className="border-2 border-emerald-500 bg-emerald-50/40">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold text-emerald-900">
                        {result.type === 'insurance_card'
                          ? isHi
                            ? 'वैध ₹5 लाख बीमा कार्ड'
                            : 'Verified ₹5 Lakh Insurance Card'
                          : isHi
                            ? 'वैध स्वीकृत योजना रसीद'
                            : 'Verified Approved Scheme Receipt'}
                      </p>
                      <p className="font-mono text-xs font-semibold text-emerald-700">{result.id}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="success" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
                      {result.status?.toUpperCase()}
                    </Badge>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      leftIcon={<Printer className="h-3.5 w-3.5" />}
                      onClick={() => window.print()}
                      className="print:hidden"
                    >
                      {isHi ? 'प्रिंट करें' : 'Print'}
                    </Button>
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-emerald-200 pt-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-500">{isHi ? 'कार्डधारक / लाभार्थी' : 'Holder / Beneficiary'}</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">{result.maskedHolderName}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">{isHi ? 'योजना / प्लान' : 'Scheme / Plan'}</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">{result.schemeName}</dd>
                  </div>
                  {result.issuedAt && (
                    <div>
                      <dt className="text-slate-500">{isHi ? 'जारी तिथि' : 'Issued On'}</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">
                        {new Date(result.issuedAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </dd>
                    </div>
                  )}
                  {result.validUntil && (
                    <div>
                      <dt className="text-slate-500">{isHi ? 'वैधता समाप्त' : 'Valid Until'}</dt>
                      <dd className="mt-0.5 font-semibold text-emerald-800">
                        {new Date(result.validUntil).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </dd>
                    </div>
                  )}
                </dl>
              </Card>
            ) : (
              <Card padding="lg" className="border-2 border-red-300 bg-red-50/40">
                <div className="flex items-center gap-2.5 text-red-800">
                  <XCircle className="h-6 w-6 shrink-0 text-red-600" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold">
                      {isHi ? 'आईडी सत्यापित नहीं हो सकी' : 'Record Not Found or Not Yet Approved'}
                    </p>
                    <p className="text-xs text-red-700">
                      {isHi
                        ? `आईडी "${result.id}" सक्रिय या स्वीकृत रिकॉर्ड से मेल नहीं खाती।`
                        : `No active Insurance Card or Admin-approved Scheme Receipt matched "${result.id}".`}
                    </p>
                  </div>
                </div>
              </Card>
            )
          ) : null}
        </div>
      </Section>
    </div>
  );
}
