import { useState, type FormEvent } from 'react';
import { KeyRound, Save } from 'lucide-react';
import { Alert, Button, Input, Section } from '@/components';
import { useLanguage } from '@/context';
import { authApi } from '@/services/api';

export interface ChangePasswordSectionProps {
  readonly minLength?: number;
}

export function ChangePasswordSection({ minLength = 8 }: ChangePasswordSectionProps) {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'danger'; message: string } | null>(
    null,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFeedback(null);

    if (!currentPassword) {
      setFeedback({
        type: 'danger',
        message: isHi ? 'कृपया वर्तमान पासवर्ड दर्ज करें।' : 'Please enter your current password.',
      });
      return;
    }

    if (newPassword.length < minLength) {
      setFeedback({
        type: 'danger',
        message: isHi
          ? `नया पासवर्ड कम से कम ${minLength} अक्षरों का होना चाहिए।`
          : `New password must be at least ${minLength} characters long.`,
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setFeedback({
        type: 'danger',
        message: isHi
          ? 'नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।'
          : 'New password and confirm password do not match.',
      });
      return;
    }

    if (newPassword === currentPassword) {
      setFeedback({
        type: 'danger',
        message: isHi
          ? 'नया पासवर्ड वर्तमान पासवर्ड से अलग होना चाहिए।'
          : 'New password must be different from your current password.',
      });
      return;
    }

    setIsSaving(true);
    try {
      const res = await authApi.changePassword(currentPassword, newPassword);
      if (!res.success) {
        setFeedback({
          type: 'danger',
          message:
            res.error ||
            (isHi
              ? 'पासवर्ड अपडेट नहीं हो सका। कृपया पुनः प्रयास करें।'
              : 'Unable to update password. Please check your current password.'),
        });
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({
        type: 'success',
        message: isHi
          ? 'पासवर्ड सफलतापूर्वक बदल दिया गया है।'
          : 'Your password has been updated successfully.',
      });
    } catch {
      setFeedback({
        type: 'danger',
        message: isHi
          ? 'सर्वर से कनेक्ट नहीं हो सका।'
          : 'Unable to reach server while updating password.',
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Section
      title={isHi ? 'पासवर्ड बदलें' : 'Change Password'}
      description={
        isHi
          ? `सुरक्षा के लिए अपना वर्तमान पासवर्ड सत्यापित करके नया पासवर्ड (कम से कम ${minLength} अक्षर) सेट करें।`
          : `Verify your current password and set a new password (minimum ${minLength} characters).`
      }
      headingLevel="h2"
      surface="card"
      spacing="md"
    >
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
        {feedback && (
          <div role="status" aria-live="polite">
            <Alert variant={feedback.type}>{feedback.message}</Alert>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Input
            id="change-password-current"
            type="password"
            label={isHi ? 'वर्तमान पासवर्ड' : 'Current Password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            required
            leftIcon={<KeyRound className="h-4 w-4" />}
          />
          <Input
            id="change-password-new"
            type="password"
            label={isHi ? 'नया पासवर्ड' : 'New Password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            required
            hint={
              isHi
                ? `कम से कम ${minLength} अक्षर`
                : `Minimum ${minLength} characters`
            }
          />
          <Input
            id="change-password-confirm"
            type="password"
            label={isHi ? 'नया पासवर्ड दोबारा दर्ज करें' : 'Confirm New Password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            variant="primary"
            isLoading={isSaving}
            disabled={isSaving}
            leftIcon={<Save className="h-4 w-4" />}
          >
            {isHi ? 'पासवर्ड अपडेट करें' : 'Update Password'}
          </Button>
        </div>
      </form>
    </Section>
  );
}
