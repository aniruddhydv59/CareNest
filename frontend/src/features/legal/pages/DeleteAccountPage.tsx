import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { CheckCircle2, ShieldAlert, Trash2 } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Input,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import { useDocumentTitle } from '@/hooks';
import {
  authApi,
  citizenApi,
  clearStoredTokens,
  getStoredAccessToken,
  getStoredUser,
  requestCitizenOtpWithWidget,
  verifyMsg91WidgetOtp,
} from '@/services/api';

/**
 * Public Account Deletion Page ("/delete-account") for DPDP & Google Play Data Safety compliance.
 * Allows authenticated citizens or OTP-verified users to permanently delete their account and data.
 */
export function DeleteAccountPage() {
  const { language } = useLanguage();
  useDocumentTitle(language === 'hi' ? 'खाता हटाएँ | Swasth Bharat Yojna' : 'Delete Account | Swasth Bharat Yojna');

  const storedUser = getStoredUser() as { role?: string } | null;
  const isLoggedInCitizen = Boolean(getStoredAccessToken() && storedUser?.role === 'citizen');

  const [mobileNumber, setMobileNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [msg91ReqId, setMsg91ReqId] = useState<string | undefined>(undefined);
  const [confirmChecked, setConfirmChecked] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deletedSuccess, setDeletedSuccess] = useState(false);

  async function handleSendOtp(event: FormEvent): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);
    const cleaned = mobileNumber.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleaned)) {
      setErrorMessage(
        language === 'hi'
          ? 'कृपया 10 अंकों का मान्य मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit Indian mobile number.',
      );
      return;
    }

    setIsBusy(true);
    try {
      const res = await requestCitizenOtpWithWidget(cleaned, 'login');
      if (res.success && res.challengeId) {
        setChallengeId(res.challengeId);
        setMsg91ReqId(res.msg91ReqId);
      } else {
        setErrorMessage(res.error || 'Could not send OTP to this mobile number.');
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Network error sending OTP.');
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDeleteWithOtp(event: FormEvent): Promise<void> {
    event.preventDefault();
    setErrorMessage(null);
    if (!confirmChecked) {
      setErrorMessage(
        language === 'hi'
          ? 'कृपया स्थायी खाता विलोपन की पुष्टि करें।'
          : 'Please confirm that you want to permanently delete your account.',
      );
      return;
    }
    if (!challengeId || otpCode.trim().length < 4) {
      setErrorMessage('Please enter the verification OTP sent to your mobile.');
      return;
    }

    setIsBusy(true);
    try {
      let codeToVerify = otpCode.trim();
      const msg91Res = await verifyMsg91WidgetOtp(codeToVerify, msg91ReqId);
      if (msg91Res.rejected) {
        setErrorMessage(msg91Res.error || 'Invalid OTP.');
        return;
      }
      if (msg91Res.success && msg91Res.token) {
        codeToVerify = msg91Res.token;
      }

      const verifyRes = await authApi.verifyCitizenOtp({
        challengeId,
        otpCode: codeToVerify,
      });
      if (!verifyRes.success) {
        setErrorMessage(verifyRes.error || 'OTP verification failed.');
        return;
      }

      const delRes = await citizenApi.deleteAccount();
      if (delRes.success) {
        clearStoredTokens();
        setDeletedSuccess(true);
      } else {
        setErrorMessage(delRes.error || 'Account deletion failed.');
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Network error deleting account.');
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDirectDelete(): Promise<void> {
    setErrorMessage(null);
    if (!confirmChecked) {
      setErrorMessage(
        language === 'hi'
          ? 'कृपया स्थायी खाता विलोपन की पुष्टि करें।'
          : 'Please tick the confirmation checkbox first.',
      );
      return;
    }
    setIsBusy(true);
    try {
      const delRes = await citizenApi.deleteAccount();
      if (delRes.success) {
        clearStoredTokens();
        setDeletedSuccess(true);
      } else {
        setErrorMessage(delRes.error || 'Unable to delete account.');
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Network error deleting account.');
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-4">
      <Section
        eyebrow={language === 'hi' ? 'डेटा एवं गोपनीयता' : 'Data & Privacy'}
        title={language === 'hi' ? 'Swasth Bharat Yojna खाता हटाएँ' : 'Delete Your Swasth Bharat Yojna Account'}
        headingLevel="h1"
        description={
          language === 'hi'
            ? 'आप अपना Swasth Bharat Yojna खाता और उससे जुड़ा सारा व्यक्तिगत डेटा स्थायी रूप से हटा सकते हैं।'
            : 'Permanently delete your Swasth Bharat Yojna account, profile, family members, and uploaded documents.'
        }
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="warning" icon={<ShieldAlert className="h-3.5 w-3.5" />}>
            {language === 'hi' ? 'स्थायी डेटा विलोपन' : 'Permanent Data Deletion'}
          </Badge>
        </div>
      </Section>

      <Card padding="md" className="space-y-3 border-border-strong">
        <h2 className="text-base font-semibold text-ink-primary">
          {language === 'hi' ? 'क्या-क्या हटाया जाएगा?' : 'What Data Is Deleted?'}
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-secondary">
          <li>
            {language === 'hi'
              ? 'आपका खाता, मोबाइल नंबर, ईमेल, पता, और प्रोफ़ाइल विवरण।'
              : 'Your user account, mobile number, email, address, and citizen profile.'}
          </li>
          <li>
            {language === 'hi'
              ? 'परिवार के सभी सदस्यों की जानकारी, अपलोड किए गए दस्तावेज़ (Supabase/GridFS), और आवेदन।'
              : 'All family member records, uploaded verification documents (deleted from cloud storage), and applications.'}
          </li>
          <li>
            {language === 'hi'
              ? 'सभी सक्रिय सत्र और सहमति लॉग (सिवाय उन भुगतान/कर रिकॉर्ड के जिन्हें कानून के तहत रखना अनिवार्य हो)।'
              : 'All active sessions and consent logs (only statutory payment/audit references may be retained where required by Indian law).'}
          </li>
        </ul>
      </Card>

      {deletedSuccess ? (
        <Card padding="lg" className="space-y-4 border-status-success-border">
          <div className="flex items-center gap-2 text-status-success-text">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="text-base font-semibold">
              {language === 'hi' ? 'खाता स्थायी रूप से हटा दिया गया' : 'Account Permanently Deleted'}
            </h2>
          </div>
          <p className="text-sm text-ink-secondary">
            {language === 'hi'
              ? 'आपका Swasth Bharat Yojna खाता और सभी व्यक्तिगत डेटा हटा दिया गया है।'
              : 'Your Swasth Bharat Yojna account and all associated personal data have been permanently deleted.'}
          </p>
          <Link to="/" className="inline-flex text-sm font-semibold text-brand-700 underline">
            {language === 'hi' ? 'होम पेज पर जाएँ' : 'Return to Home'}
          </Link>
        </Card>
      ) : (
        <Card padding="lg" className="space-y-4 border-border-strong border-t-4 border-t-status-danger-border">
          {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}

          {isLoggedInCitizen ? (
            <div className="space-y-4">
              <p className="text-sm text-ink-secondary">
                {language === 'hi'
                  ? 'आप वर्तमान में लॉग-इन हैं। नीचे पुष्टि करके अपना खाता स्थायी रूप से हटा सकते हैं।'
                  : 'You are currently signed in. Confirm below to permanently delete your account and all data.'}
              </p>
              <label className="flex items-start gap-2.5 text-sm text-ink-primary">
                <input
                  type="checkbox"
                  checked={confirmChecked}
                  onChange={(e) => setConfirmChecked(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-border-control text-brand-700"
                />
                <span>
                  {language === 'hi'
                    ? 'मैं समझता/समझती हूँ कि यह क्रिया पूर्ववत नहीं हो सकती और मेरा सारा डेटा स्थायी रूप से हट जाएगा।'
                    : 'I understand this action cannot be undone and all my personal data will be permanently deleted.'}
                </span>
              </label>
              <Button
                type="button"
                variant="danger"
                isLoading={isBusy}
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => void handleDirectDelete()}
              >
                {language === 'hi' ? 'मेरा खाता स्थायी रूप से हटाएँ' : 'Delete My Account Permanently'}
              </Button>
            </div>
          ) : !challengeId ? (
            <form onSubmit={(e) => void handleSendOtp(e)} className="space-y-4">
              <p className="text-sm text-ink-secondary">
                {language === 'hi'
                  ? 'खाता हटाने के लिए अपना पंजीकृत 10-अंकीय मोबाइल नंबर दर्ज करें और OTP से सत्यापित करें:'
                  : 'Enter your registered 10-digit mobile number to verify ownership via OTP and delete your account:'}
              </p>
              <Input
                label={language === 'hi' ? 'पंजीकृत मोबाइल नंबर' : 'Registered Mobile Number'}
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" isLoading={isBusy}>
                {language === 'hi' ? 'सत्यापन OTP भेजें' : 'Send Verification OTP'}
              </Button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleDeleteWithOtp(e)} className="space-y-4">
              <Input
                label={language === 'hi' ? 'OTP दर्ज करें' : 'Enter Verification OTP'}
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit OTP"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                required
              />
              <label className="flex items-start gap-2.5 text-sm text-ink-primary">
                <input
                  type="checkbox"
                  checked={confirmChecked}
                  onChange={(e) => setConfirmChecked(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-border-control text-brand-700"
                />
                <span>
                  {language === 'hi'
                    ? 'मैं पुष्टि करता/करती हूँ कि मेरा खाता और सारा डेटा स्थायी रूप से हटा दिया जाए।'
                    : 'I confirm I want to permanently delete my account and all associated data.'}
                </span>
              </label>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  type="submit"
                  variant="danger"
                  isLoading={isBusy}
                  leftIcon={<Trash2 className="h-4 w-4" />}
                >
                  {language === 'hi' ? 'खाता स्थायी रूप से हटाएँ' : 'Permanently Delete Account'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() => {
                    setChallengeId(null);
                    setOtpCode('');
                  }}
                >
                  {language === 'hi' ? 'वापस' : 'Back'}
                </Button>
              </div>
            </form>
          )}
        </Card>
      )}

      <p className="text-xs text-ink-muted">
        {language === 'hi' ? 'सहायता / शिकायत संपर्क: ' : 'Privacy & Grievance Contact: '}
        <a
          href="mailto:support.sbyhealthservices@gmail.com"
          className="font-medium text-brand-700 underline-offset-4 hover:underline"
        >
          support.sbyhealthservices@gmail.com
        </a>
        {language === 'hi'
          ? ' (7 कार्य दिवसों के भीतर उत्तर)।'
          : ' (Response within 7 working days).'}
      </p>
    </div>
  );
}
