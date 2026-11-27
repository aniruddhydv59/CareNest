import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ChevronDown, Search } from 'lucide-react';
import { ROUTES } from '@/app/config/routes';
import {
  Badge,
  Breadcrumb,
  Button,
  Card,
  EmptyState,
  Input,
  Section,
} from '@/components';
import { useLanguage } from '@/context';
import {
  FAQ_CATEGORIES,
  FAQ_CATEGORY_LABELS_HI,
  MOCK_FAQS,
  localizeFaq,
  type FaqCategory,
} from '@/data';
import { useDocumentTitle } from '@/hooks';
import { cn } from '@/utils';
import { PUBLIC_PAGES_COPY } from '../data/publicPagesCopy';

/**
 * Module A12 — Frequently Asked Questions Page ("/faqs").
 * Accessible bilingual accordion covering ₹50 verification fee, 30-day window, conditional cards, and schemes.
 */
export function FaqsPage() {
  const { language } = useLanguage();
  const copy = PUBLIC_PAGES_COPY[language].faqs;
  const common = PUBLIC_PAGES_COPY[language].common;

  useDocumentTitle(copy.pageTitle);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | FaqCategory>('all');
  const [openIds, setOpenIds] = useState<string[]>([
    'faq-independent-platform',
    'faq-verification-fee-50',
  ]);

  const localizedFaqs = useMemo(
    () => MOCK_FAQS.map((item) => localizeFaq(item, language)),
    [language],
  );

  const filteredFaqs = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return localizedFaqs.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesQuery =
        normalized.length === 0 ||
        item.question.toLowerCase().includes(normalized) ||
        item.answer.toLowerCase().includes(normalized) ||
        item.categoryLabel.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [localizedFaqs, searchQuery, selectedCategory]);

  function toggleItem(id: string): void {
    setOpenIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function expandAll(): void {
    setOpenIds(filteredFaqs.map((item) => item.id));
  }

  function collapseAll(): void {
    setOpenIds([]);
  }

  function resetFilters(): void {
    setSearchQuery('');
    setSelectedCategory('all');
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <Breadcrumb
        items={[
          { label: common.home, to: ROUTES.public.home },
          { label: copy.breadcrumb },
        ]}
      />

      <Section
        eyebrow={copy.eyebrow}
        title={copy.title}
        headingLevel="h1"
        description={copy.description}
        surface="card"
        spacing="md"
        className="border-t-4 border-t-brand-700 border-border-strong"
      >
        <div className="space-y-4">
          <Input
            label={copy.searchLabel}
            placeholder={copy.searchPlaceholder}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />

          <div
            role="group"
            aria-label={copy.topicFilterAria}
            className="flex flex-wrap items-center gap-2"
          >
            {FAQ_CATEGORIES.map((category) => {
              const active = selectedCategory === category.value;
              const label =
                language === 'hi' ? FAQ_CATEGORY_LABELS_HI[category.value] : category.label;
              return (
                <button
                  key={category.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(category.value)}
                  className={cn(
                    'inline-flex min-h-11 items-center rounded-lg border px-3.5 text-xs font-medium transition-colors duration-150 sm:text-sm',
                    active
                      ? 'border-brand-700 bg-brand-700 text-ink-inverse'
                      : 'border-border-strong bg-surface-card text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary',
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </Section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm text-ink-secondary">
          {copy.showingPrefix}{' '}
          <span className="font-semibold text-ink-primary">{filteredFaqs.length}</span>{' '}
          {copy.showingSuffix}
        </p>
        {filteredFaqs.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={expandAll}>
              {copy.expandAll}
            </Button>
            <Button variant="outline" size="sm" onClick={collapseAll}>
              {copy.collapseAll}
            </Button>
          </div>
        )}
      </div>

      {filteredFaqs.length === 0 ? (
        <EmptyState
          title={copy.emptyTitle}
          description={copy.emptyDesc}
          action={
            <Button variant="primary" onClick={resetFilters}>
              {common.resetFilters}
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredFaqs.map((item) => {
            const isOpen = openIds.includes(item.id);
            const panelId = `${item.id}-panel`;
            const buttonId = `${item.id}-trigger`;

            return (
              <Card key={item.id} padding="none" className="overflow-hidden">
                <h2 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex min-h-11 w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-surface-subtle"
                  >
                    <span className="min-w-0 space-y-1">
                      <Badge variant="neutral" size="sm">
                        {item.categoryLabel}
                      </Badge>
                      <span className="block text-sm font-semibold text-ink-primary sm:text-base">
                        {item.question}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-5 w-5 shrink-0 text-ink-muted transition-transform duration-150',
                        isOpen && 'rotate-180 text-brand-700',
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h2>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="border-t border-border-subtle bg-surface-subtle/40 px-5 py-4"
                >
                  <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary">
                    {item.answer}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Card variant="subtle" padding="md">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-ink-primary">
              {copy.stillHaveQuestionTitle}
            </h2>
            <p className="text-sm text-ink-secondary">{copy.stillHaveQuestionDesc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={ROUTES.public.contact}
              className="inline-flex min-h-11 items-center rounded-lg bg-brand-700 px-4 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              {copy.contactUs}
            </Link>
            <Link
              to={ROUTES.legal.disclaimer}
              className="inline-flex min-h-11 items-center rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-medium text-ink-primary hover:bg-surface-subtle"
            >
              {copy.platformDisclaimer}
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
