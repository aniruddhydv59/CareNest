import { Link } from 'react-router';
import { Calendar, CheckCircle2, FileText } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Alert,
  Badge,
  Breadcrumb,
  Card,
  Section,
  SimulationBanner,
} from '@/components';
import { useLanguage } from '@/context';
import {
  LEGAL_DOCUMENTS,
  PUBLIC_SITE_COPY,
  localizeLegalDocument,
  type LegalDocument,
} from '@/data';
import { useDocumentTitle } from '@/hooks';
import { cn } from '@/utils';

export interface LegalDocumentViewProps {
  readonly document: LegalDocument;
}

/**
 * Shared accessible bilingual template for CareNest Legal & Information pages (Module H1–H6).
 * Enforces <= 75ch prose readability, section jump links, and cross-document navigation.
 */
export function LegalDocumentView({ document }: LegalDocumentViewProps) {
  const { language } = useLanguage();
  const siteCopy = PUBLIC_SITE_COPY[language];
  const chrome = siteCopy.legalChrome;
  const disclosures = siteCopy.disclosures;
  const localizedDoc = localizeLegalDocument(document, language);

  useDocumentTitle(localizedDoc.title);

  return (
    <div className="space-y-6 sm:space-y-8">
      <Breadcrumb
        items={[
          { label: chrome.home, to: ROUTES.public.home },
          { label: chrome.legalInfo, to: ROUTES.legal.disclaimer },
          { label: localizedDoc.shortTitle },
        ]}
      />

      <Section
        eyebrow={chrome.eyebrow}
        title={localizedDoc.title}
        headingLevel="h1"
        description={localizedDoc.summary}
        surface="card"
        spacing="lg"
        className="border-t-4 border-t-brand-700 border-border-strong"
      >
        <div className="flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
          <Badge variant="brand" icon={<FileText className="h-3.5 w-3.5" />}>
            {localizedDoc.complianceTag}
          </Badge>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            <span>
              {chrome.effectiveLabel} {localizedDoc.effectiveDate}
            </span>
          </span>
          <span className="text-ink-muted" aria-hidden="true">
            ·
          </span>
          <span>
            {chrome.lastReviewedLabel} {localizedDoc.lastReviewed}
          </span>
        </div>
      </Section>

      <SimulationBanner />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <aside className="space-y-4 lg:sticky lg:top-20 lg:col-span-4">
          <Card padding="md" className="space-y-3">
            <h2 className="text-sm font-semibold text-ink-primary">{chrome.onThisPage}</h2>
            <nav aria-label={chrome.onThisPage}>
              <ul className="space-y-1 text-sm">
                {localizedDoc.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="inline-flex min-h-11 items-center text-ink-secondary underline-offset-4 hover:text-brand-700 hover:underline"
                    >
                      {section.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Card>

          <Card padding="md" className="space-y-3">
            <h2 className="text-sm font-semibold text-ink-primary">{chrome.allDocuments}</h2>
            <nav aria-label={chrome.allDocuments}>
              <ul className="space-y-1 text-sm">
                {LEGAL_DOCUMENTS.map((item) => {
                  const localizedItem = localizeLegalDocument(item, language);
                  const isCurrent = item.slug === document.slug;
                  return (
                    <li key={item.slug}>
                      <Link
                        to={item.routePath}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={cn(
                          'inline-flex min-h-11 w-full items-center rounded-md px-3 transition-colors duration-150',
                          isCurrent
                            ? 'bg-brand-50 font-semibold text-brand-800'
                            : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary',
                        )}
                      >
                        {localizedItem.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </Card>
        </aside>

        <article className="space-y-6 lg:col-span-8">
          <Card variant="subtle" padding="md" className="space-y-3">
            <h2 className="text-sm font-semibold text-ink-primary">{chrome.keyTakeaways}</h2>
            <ul className="space-y-2 text-sm leading-relaxed text-ink-secondary">
              {localizedDoc.keyTakeaways.map((takeaway) => (
                <li key={takeaway} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-status-success-accent"
                    aria-hidden="true"
                  />
                  <span>{takeaway}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card padding="lg" className="space-y-8">
            {localizedDoc.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="scroll-mt-24 space-y-3"
              >
                <h2
                  id={`${section.id}-title`}
                  className="text-lg font-semibold tracking-tight text-ink-primary"
                >
                  {section.heading}
                </h2>
                <div className="max-w-[70ch] space-y-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="list-disc space-y-2 pl-5">
                      {section.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </Card>

          <Alert variant="info" title={chrome.noticeTitle}>
            {disclosures.independentPlatform} {disclosures.noGovernmentAffiliation}{' '}
            <Link
              to={ROUTES.public.contact}
              className="font-medium underline underline-offset-2 hover:text-brand-800"
            >
              {chrome.contactLink}
            </Link>{' '}
            {chrome.noticeSuffix}
          </Alert>
        </article>
      </div>
    </div>
  );
}
