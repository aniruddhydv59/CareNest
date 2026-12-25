import { useEffect, useState } from 'react';
import { CreditCard, PauseCircle, PlayCircle, Save } from 'lucide-react';
import { Alert, Badge, Button, Input, Section } from '@/components';
import { useLanguage } from '@/context';
import { adminApi } from '@/services/api';

const DEFAULT_DAILY_LIMIT = 500;

export function PaymentLimitControlSection() {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [limitInput, setLimitInput] = useState<string>(String(DEFAULT_DAILY_LIMIT));
  const [paymentsEnabled, setPaymentsEnabled] = useState<boolean>(true);
  const [dailyPaidCount, setDailyPaidCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'danger'; message: string } | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    adminApi
      .getPaymentSettings()
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        setLimitInput(String(res.data.dailyPaymentUserLimit ?? DEFAULT_DAILY_LIMIT));
        setPaymentsEnabled(Boolean(res.data.paymentsEnabled));
        setDailyPaidCount(Number(res.data.dailyPaidUsersCount ?? 0));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveSettings(nextLimit: number, nextEnabled: boolean): Promise<void> {
    setFeedback(null);
    setIsSaving(true);
    try {
      const res = await adminApi.updatePaymentSettings({
        dailyPaymentUserLimit: nextLimit,
        paymentsEnabled: nextEnabled,
      });
      if (!res.success || !res.data) {
        setFeedback({
          type: 'danger',
          message:
            res.error ||
            (isHi
              ? 'भुगतान सीमा सहेजने में त्रुटि हुई।'
              : 'Unable to save daily payment settings.'),
        });
        return;
      }
      setLimitInput(String(res.data.dailyPaymentUserLimit));
      setPaymentsEnabled(Boolean(res.data.paymentsEnabled));
      setDailyPaidCount(Number(res.data.dailyPaidUsersCount ?? dailyPaidCount));
      setFeedback({
        type: 'success',
        message: isHi
          ? 'दैनिक भुगतान सीमा और स्थिति सफलतापूर्वक अपडेट की गई।'
          : 'Daily payment limit and portal status updated successfully.',
      });
    } catch {
      setFeedback({
        type: 'danger',
        message: isHi
          ? 'सर्वर से कनेक्ट नहीं हो सका।'
          : 'Unable to reach server while updating payment settings.',
      });
    } finally {
      setIsSaving(false);
    }
  }

  function handleSaveLimit(): void {
    const parsed = Number(limitInput.trim());
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 1_000_000) {
      setFeedback({
        type: 'danger',
        message: isHi
          ? 'कृपया 0 से 10,00,000 के बीच एक मान्य संख्या दर्ज करें (0 = कोई सीमा नहीं)।'
          : 'Enter a valid whole number between 0 and 1,000,000 (0 = unlimited).',
      });
      return;
    }
    void saveSettings(parsed, paymentsEnabled);
  }

  function handleTogglePayments(): void {
    const parsed = Number(limitInput.trim());
    const validLimit =
      Number.isInteger(parsed) && parsed >= 0 && parsed <= 1_000_000
        ? parsed
        : DEFAULT_DAILY_LIMIT;
    void saveSettings(validLimit, !paymentsEnabled);
  }

  const parsedPreview = Number(limitInput);
  const displayLimit =
    Number.isFinite(parsedPreview) && parsedPreview === 0
      ? isHi
        ? 'असीमित'
        : 'Unlimited'
      : Number.isFinite(parsedPreview) && parsedPreview > 0
        ? parsedPreview
        : DEFAULT_DAILY_LIMIT;

  return (
    <Section
      title={isHi ? 'दैनिक भुगतान सीमा नियंत्रण (24 घंटे)' : 'Daily Payment Limit Control (24h)'}
      description={
        isHi
          ? 'प्रतिदिन भुगतान करने वाले उपयोगकर्ताओं की संख्या निर्धारित करें (डिफ़ॉल्ट 500) या भुगतान अस्थायी रूप से बंद/चालू करें।'
          : 'Set the maximum number of users allowed to pay per 24 hours (default 500) or pause/resume payments anytime.'
      }
      surface="card"
      spacing="md"
      actions={
        <Badge
          variant={paymentsEnabled ? 'success' : 'danger'}
          icon={<CreditCard className="h-3.5 w-3.5" />}
        >
          {paymentsEnabled
            ? isHi
              ? 'भुगतान चालू है'
              : 'Payments Active'
            : isHi
              ? 'भुगतान बंद है (Server Busy)'
              : 'Payments Paused'}
        </Badge>
      }
    >
      <div className="space-y-4">
        {feedback && (
          <Alert variant={feedback.type} title={isHi ? 'स्थिति' : 'Status'}>
            {feedback.message}
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <Input
              type="number"
              min={0}
              max={1000000}
              label={isHi ? 'दैनिक भुगतान उपयोगकर्ता सीमा' : 'Daily Payment User Limit'}
              value={limitInput}
              disabled={isLoading || isSaving}
              onChange={(e) => setLimitInput(e.target.value)}
              hint={
                isHi
                  ? `पिछले 24 घंटों में भुगतान: ${dailyPaidCount} / ${displayLimit} (0 = कोई सीमा नहीं)`
                  : `Paid in last 24h: ${dailyPaidCount} / ${displayLimit} (set 0 for unlimited)`
              }
            />
          </div>

          <div className="flex flex-wrap gap-2.5 md:col-span-7">
            <Button
              type="button"
              variant="primary"
              isLoading={isSaving}
              disabled={isLoading || isSaving}
              leftIcon={<Save className="h-4 w-4" />}
              onClick={handleSaveLimit}
            >
              {isHi ? 'सीमा सहेजें' : 'Save Limit'}
            </Button>

            <Button
              type="button"
              variant={paymentsEnabled ? 'danger' : 'outline'}
              disabled={isLoading || isSaving}
              leftIcon={
                paymentsEnabled ? (
                  <PauseCircle className="h-4 w-4" />
                ) : (
                  <PlayCircle className="h-4 w-4" />
                )
              }
              onClick={handleTogglePayments}
            >
              {paymentsEnabled
                ? isHi
                  ? 'भुगतान बंद करें'
                  : 'Pause Payments'
                : isHi
                  ? 'भुगतान चालू करें'
                  : 'Resume Payments'}
            </Button>
          </div>
        </div>
      </div>
    </Section>
  );
}
