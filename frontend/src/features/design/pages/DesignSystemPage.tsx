import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Moon,
  Plus,
  RefreshCw,
  Search,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Section,
  Select,
  Skeleton,
  SkeletonText,
  Table,
  Toast,
  type TableColumn,
} from '@/components';
import { useDocumentTitle } from '@/hooks';

interface SampleSchemeRow {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly coverage: string;
  readonly status: 'active' | 'pending' | 'archived';
}

const SAMPLE_ROWS: readonly SampleSchemeRow[] = [
  {
    id: 'SCH-01',
    name: 'Ayushman Bharat PM-JAY',
    category: 'Hospitalization',
    coverage: '₹5,00,000 / family',
    status: 'active',
  },
  {
    id: 'SCH-02',
    name: 'Delhi Arogya Kosh',
    category: 'Tertiary Care',
    coverage: 'Up to ₹5,00,000',
    status: 'pending',
  },
  {
    id: 'SCH-03',
    name: 'Preventive Family Screening',
    category: 'Diagnostics',
    coverage: 'Annual Checkup',
    status: 'archived',
  },
];

const TABLE_COLUMNS: readonly TableColumn<SampleSchemeRow>[] = [
  { key: 'id', header: 'Code', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: 'name', header: 'Scheme Name', render: (r) => <span className="font-medium">{r.name}</span> },
  { key: 'category', header: 'Category', render: (r) => r.category },
  { key: 'coverage', header: 'Coverage', align: 'right', render: (r) => r.coverage },
  {
    key: 'status',
    header: 'Status',
    render: (r) => (
      <Badge
        variant={
          r.status === 'active' ? 'success' : r.status === 'pending' ? 'warning' : 'neutral'
        }
        size="sm"
      >
        {r.status}
      </Badge>
    ),
  },
];

const COLOR_SWATCHES = [
  { label: 'Brand 700', className: 'bg-brand-700 text-ink-inverse', token: '--color-brand-700' },
  { label: 'Brand 500', className: 'bg-brand-500 text-white', token: '--color-brand-500' },
  { label: 'Saffron Accent', className: 'bg-accent-saffron text-white', token: '--color-accent-saffron' },
  { label: 'Green Accent', className: 'bg-accent-green text-white', token: '--color-accent-green' },
  { label: 'Surface Canvas', className: 'bg-surface-canvas text-ink-primary border border-border-subtle', token: '--color-surface-canvas' },
  { label: 'Surface Card', className: 'bg-surface-card text-ink-primary border border-border-subtle', token: '--color-surface-card' },
  { label: 'Surface Subtle', className: 'bg-surface-subtle text-ink-primary border border-border-subtle', token: '--color-surface-subtle' },
  { label: 'Success', className: 'bg-status-success-bg text-status-success-text border border-status-success-border', token: '--color-status-success-bg' },
  { label: 'Warning', className: 'bg-status-warning-bg text-status-warning-text border border-status-warning-border', token: '--color-status-warning-bg' },
  { label: 'Danger', className: 'bg-status-danger-bg text-status-danger-text border border-status-danger-border', token: '--color-status-danger-bg' },
  { label: 'Info', className: 'bg-status-info-bg text-status-info-text border border-status-info-border', token: '--color-status-info-bg' },
];

/**
 * Design System Showcase ("/design") displaying tokens (light/dark), typography,
 * spacing, radii, and every base component in all interactive and edge states.
 */
export function DesignSystemPage() {
  useDocumentTitle('Design System | CareNest');

  const [darkMode, setDarkMode] = useState(false);
  const [modalSize, setModalSize] = useState<'sm' | 'md' | 'lg' | null>(null);
  const [tableState, setTableState] = useState<'populated' | 'compact' | 'loading' | 'empty' | 'error'>('populated');
  const [inputValue, setInputValue] = useState('Rajesh Kumar');
  const [selectValue, setSelectValue] = useState('delhi');
  const [toastVisible, setToastVisible] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.dataset.theme = 'dark';
      root.classList.add('dark');
    } else {
      delete root.dataset.theme;
      root.classList.remove('dark');
    }
    return () => {
      delete root.dataset.theme;
      root.classList.remove('dark');
    };
  }, [darkMode]);

  return (
    <div className="space-y-8 py-6">
      <Section
        eyebrow="Design System"
        title="CareNest UI Foundations & Component States"
        headingLevel="h1"
        description="Crisp civic-grade design tokens (light & dark mode), typography, spacing, radii, and every base component in all states."
        surface="card"
        spacing="lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand">Public Health Civic Palette</Badge>
            <Badge variant="info">WCAG 2.2 AA Contrast</Badge>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            onClick={() => setDarkMode((prev) => !prev)}
          >
            {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </Button>
        </div>
      </Section>

      {/* 1. Color Tokens */}
      <Card padding="md" className="space-y-4">
        <h2 className="text-lg font-semibold text-ink-primary">1. Color Tokens</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {COLOR_SWATCHES.map((swatch) => (
            <div key={swatch.label} className="space-y-1.5">
              <div className={`flex h-14 items-center justify-center rounded-md px-3 text-xs font-semibold ${swatch.className}`}>
                {swatch.label}
              </div>
              <p className="font-mono text-[11px] text-ink-muted">{swatch.token}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* 2. Typography, Spacing & Radii */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="md" className="space-y-3">
          <h2 className="text-lg font-semibold text-ink-primary">2. Typography Scale</h2>
          <div className="space-y-2 border-t border-border-subtle pt-3">
            <p className="text-4xl font-bold tracking-tight text-ink-primary">Heading 4XL (36px)</p>
            <p className="text-2xl font-bold text-ink-primary">Heading 2XL (24px)</p>
            <p className="text-lg font-semibold text-ink-primary">Heading LG (18px)</p>
            <p className="text-base text-ink-secondary">Body Base (16px) — Primary reading copy</p>
            <p className="text-sm text-ink-secondary">Body SM (14px) — Dense portal tables & labels</p>
            <p className="font-mono text-xs text-ink-muted">Mono XS (12px) — REC-CN-2026-001</p>
          </div>
        </Card>

        <Card padding="md" className="space-y-4">
          <h2 className="text-lg font-semibold text-ink-primary">3. Spacing (4px Base) & Radii</h2>
          <div className="space-y-2 border-t border-border-subtle pt-3">
            {[
              { name: 'space-2 (8px)', width: 'w-2' },
              { name: 'space-4 (16px)', width: 'w-4' },
              { name: 'space-6 (24px)', width: 'w-6' },
              { name: 'space-8 (32px)', width: 'w-8' },
              { name: 'space-12 (48px)', width: 'w-12' },
            ].map((sp) => (
              <div key={sp.name} className="flex items-center gap-3 text-xs text-ink-secondary">
                <span className="w-28 font-mono">{sp.name}</span>
                <div className={`h-3 rounded-xs bg-brand-500 ${sp.width}`} />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <div className="rounded-sm border border-border-strong bg-surface-subtle px-3 py-1.5 text-xs">radius-sm (4px)</div>
            <div className="rounded-md border border-border-strong bg-surface-subtle px-3 py-1.5 text-xs">radius-md (6px)</div>
            <div className="rounded-lg border border-border-strong bg-surface-subtle px-3 py-1.5 text-xs">radius-lg (8px)</div>
            <div className="rounded-full border border-border-strong bg-surface-subtle px-3 py-1.5 text-xs">radius-full</div>
          </div>
        </Card>
      </div>

      {/* 4. Button States */}
      <Card padding="md" className="space-y-4">
        <h2 className="text-lg font-semibold text-ink-primary">4. Button (All Variants & States)</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />}>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />}>Danger</Button>
          <Button variant="primary" isLoading>Loading</Button>
          <Button variant="primary" disabled>Disabled</Button>
          <Button variant="outline" size="sm">Small</Button>
          <Button variant="primary" size="lg">Large</Button>
        </div>
      </Card>

      {/* 5. Input & Select States */}
      <Card padding="md" className="space-y-4">
        <h2 className="text-lg font-semibold text-ink-primary">5. Input & Select (All States)</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Default Input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            hint="Standard citizen search or text input"
          />
          <Input
            label="Input with Validation Error"
            value="98765"
            onChange={() => {}}
            error="Please enter a valid 10-digit Indian mobile number."
          />
          <Input label="Disabled Input" value="Read-only verified record" onChange={() => {}} disabled />
          <Select
            label="Default Select"
            value={selectValue}
            onChange={(e) => setSelectValue(e.target.value)}
            options={[
              { value: 'delhi', label: 'Delhi' },
              { value: 'maharashtra', label: 'Maharashtra' },
              { value: 'karnataka', label: 'Karnataka' },
            ]}
            hint="Select your state"
          />
          <Select
            label="Select with Error"
            value=""
            onChange={() => {}}
            placeholder="Choose a district…"
            options={[{ value: 'south_delhi', label: 'South Delhi' }]}
            error="District selection is required."
          />
          <Select
            label="Disabled Select"
            value="delhi"
            onChange={() => {}}
            options={[{ value: 'delhi', label: 'Delhi (Locked Scope)' }]}
            disabled
          />
        </div>
      </Card>

      {/* 6. Toast & Modal */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="md" className="space-y-3">
          <h2 className="text-lg font-semibold text-ink-primary">6. Toast (All Variants)</h2>
          <div className="space-y-2.5">
            {toastVisible && (
              <Toast
                variant="success"
                title="Profile Saved"
                description="Changes synced with CareNest server."
                onDismiss={() => setToastVisible(false)}
              />
            )}
            <Toast
              variant="info"
              title="Background Refresh"
              description="Catalog data updated."
              action={
                !toastVisible ? (
                  <Button size="sm" variant="outline" onClick={() => setToastVisible(true)}>
                    Restore Success Toast
                  </Button>
                ) : undefined
              }
            />
            <Toast variant="warning" title="Verification Expiring" description="Complete profile within 7 days." />
            <Toast variant="danger" title="Action Rolled Back" description="Could not save changes; previous state restored." />
          </div>
        </Card>

        <Card padding="md" className="space-y-4">
          <h2 className="text-lg font-semibold text-ink-primary">7. Modal (Sizes & Confirm Flow)</h2>
          <p className="text-sm text-ink-secondary">
            Accessible focus-trapped dialog supporting Escape, backdrop click, and sizes sm / md / lg.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setModalSize('sm')}>Open Small Modal</Button>
            <Button variant="primary" onClick={() => setModalSize('md')}>Open Medium Modal</Button>
            <Button variant="secondary" onClick={() => setModalSize('lg')}>Open Large Modal</Button>
          </div>
          <Modal
            isOpen={modalSize !== null}
            onClose={() => setModalSize(null)}
            size={modalSize ?? 'md'}
            title={`Sample ${modalSize?.toUpperCase()} Dialog`}
            description="Used for confirmations, consent reviews, and safe destructive actions."
            footer={
              <>
                <Button variant="outline" onClick={() => setModalSize(null)}>Cancel</Button>
                <Button
                  variant="primary"
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={() => setModalSize(null)}
                >
                  Confirm
                </Button>
              </>
            }
          >
            <p className="text-sm text-ink-secondary">
              Modal body content renders inside semantic surface tokens with keyboard trap and Escape handling.
            </p>
          </Modal>
        </Card>
      </div>

      {/* 8. Table (All States) */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink-primary">8. Table (All States)</h2>
          <div className="flex flex-wrap gap-2">
            {(['populated', 'compact', 'loading', 'empty', 'error'] as const).map((state) => (
              <Button
                key={state}
                size="sm"
                variant={tableState === state ? 'primary' : 'outline'}
                onClick={() => setTableState(state)}
              >
                {state}
              </Button>
            ))}
          </div>
        </div>

        <Table
          caption="Sample health schemes table"
          columns={TABLE_COLUMNS}
          rows={tableState === 'empty' ? [] : SAMPLE_ROWS}
          rowKey={(r) => r.id}
          compact={tableState === 'compact'}
          isLoading={tableState === 'loading'}
          errorMessage={
            tableState === 'error'
              ? 'Simulated API failure while loading schemes table.'
              : null
          }
          onRetry={() => setTableState('populated')}
          emptyTitle="No health schemes match filters"
          emptyDescription="Try clearing your search or selecting another state."
          emptyAction={
            <Button size="sm" variant="outline" onClick={() => setTableState('populated')}>
              Reset Table
            </Button>
          }
        />
      </Card>

      {/* 9. EmptyState, ErrorState & Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <EmptyState
          title="No Saved Hospitals"
          description="Bookmark verified hospitals to access them quickly here."
          action={<Button size="sm" variant="primary">Browse Hospitals</Button>}
        />
        <ErrorState
          title="Connection Timed Out"
          description="The upstream service took too long to respond."
          onRetry={() => {}}
          retryLabel="Retry Request"
        />
        <Card padding="md" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink-primary">Skeleton Loaders</h3>
            <RefreshCw className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton variant="circular" className="h-10 w-10 shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton variant="text" className="h-4 w-3/4" />
              <Skeleton variant="text" className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton variant="rectangular" className="h-16 w-full rounded-md" />
          <SkeletonText lines={2} />
        </Card>
      </div>
    </div>
  );
}
