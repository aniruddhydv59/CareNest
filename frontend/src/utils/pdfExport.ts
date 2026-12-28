import { jsPDF } from 'jspdf';
import type {
  CitizenApplicationReceiptData,
  CitizenInsuranceCardData,
} from '@/services/api/citizenApi';

function formatPdfDate(iso: string | Date | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function downloadInsuranceCardPdf(
  card: CitizenInsuranceCardData,
  qrDataUrl?: string | null,
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Tricolor top strip
  doc.setFillColor(255, 153, 51);
  doc.rect(36, 36, (pageWidth - 72) / 3, 6, 'F');
  doc.setFillColor(241, 245, 249);
  doc.rect(36 + (pageWidth - 72) / 3, 36, (pageWidth - 72) / 3, 6, 'F');
  doc.setFillColor(19, 136, 8);
  doc.rect(36 + ((pageWidth - 72) * 2) / 3, 36, (pageWidth - 72) / 3, 6, 'F');

  // Navy header
  doc.setFillColor(11, 31, 58);
  doc.rect(36, 42, pageWidth - 72, 74, 'F');
  doc.setTextColor(252, 211, 77);
  doc.setFontSize(10);
  doc.text('SWASTH BHARAT YOJNA', 54, 66);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('Rs. 5,00,000 Health Insurance Card', 54, 90);

  doc.setFontSize(9);
  doc.setTextColor(110, 231, 183);
  doc.text('INSURANCE ID', pageWidth - 54, 66, { align: 'right' });
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text(card.insuranceCardId, pageWidth - 54, 88, { align: 'right' });

  // Body border
  doc.setDrawColor(11, 31, 58);
  doc.setLineWidth(1.5);
  doc.rect(36, 42, pageWidth - 72, 420);

  // Plan banner
  doc.setFillColor(241, 245, 249);
  doc.rect(37, 116, pageWidth - 74, 36, 'F');
  doc.setTextColor(21, 128, 61);
  doc.setFontSize(10);
  doc.text('ACTIVE COVERAGE: Rs. 5,00,000 (2 Years) - Renewable Free After 2 Years', 54, 138);

  // Holder details
  doc.setTextColor(15, 23, 42);
  let y = 180;
  const rows: [string, string][] = [
    ['Primary Cardholder', card.holder.fullName || '—'],
    ['Registered Mobile', card.holder.mobileNumber || '—'],
    ['District & State', [card.holder.district, card.holder.state].filter(Boolean).join(', ') || '—'],
    ['Issue Date', formatPdfDate(card.issuedAt)],
    ['Valid Until (2 Years)', formatPdfDate(card.validUntil)],
    ['Covered Members', `${card.coveredMembersCount} / ${card.totalMembersCount} Members`],
    ['Verification Receipt Ref', card.receiptNumber || '—'],
  ];

  for (const [label, val] of rows) {
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(label.toUpperCase(), 54, y);
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(val, 210, y);
    y += 24;
  }

  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', pageWidth - 150, 172, 92, 92);
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Scan to Verify ID', pageWidth - 104, 276, { align: 'center' });
  }

  // Family members
  if (card.familyMembers.length > 0) {
    y += 10;
    doc.setFontSize(10);
    doc.setTextColor(11, 31, 58);
    doc.text('Registered Family Members:', 54, y);
    y += 18;
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    for (const [idx, m] of card.familyMembers.slice(0, 8).entries()) {
      doc.text(
        `${idx + 1}. ${m.fullName} (${m.relationship || 'Member'}, ${m.gender || '—'})`,
        54,
        y,
      );
      y += 16;
    }
  }

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Digitally generated proof by Swasth Bharat Yojna (swasthbharatyojna.com)',
    54,
    446,
  );

  doc.save(`SwasthBharat-InsuranceCard-${card.insuranceCardId}.pdf`);
}

export function downloadApplicationReceiptPdf(
  receipt: CitizenApplicationReceiptData,
  qrDataUrl?: string | null,
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(255, 153, 51);
  doc.rect(36, 36, (pageWidth - 72) / 3, 6, 'F');
  doc.setFillColor(241, 245, 249);
  doc.rect(36 + (pageWidth - 72) / 3, 36, (pageWidth - 72) / 3, 6, 'F');
  doc.setFillColor(19, 136, 8);
  doc.rect(36 + ((pageWidth - 72) * 2) / 3, 36, (pageWidth - 72) / 3, 6, 'F');

  doc.setFillColor(11, 31, 58);
  doc.rect(36, 42, pageWidth - 72, 74, 'F');
  doc.setTextColor(252, 211, 77);
  doc.setFontSize(10);
  doc.text('SWASTH BHARAT YOJNA', 54, 66);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('Scheme Registration Receipt', 54, 90);

  doc.setFontSize(9);
  doc.setTextColor(110, 231, 183);
  doc.text('RECEIPT NO.', pageWidth - 54, 66, { align: 'right' });
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text(receipt.receiptNumber, pageWidth - 54, 88, { align: 'right' });

  doc.setDrawColor(11, 31, 58);
  doc.setLineWidth(1.5);
  doc.rect(36, 42, pageWidth - 72, 380);

  doc.setFillColor(239, 246, 255);
  doc.rect(37, 116, pageWidth - 74, 42, 'F');
  doc.setTextColor(21, 128, 61);
  doc.setFontSize(10);
  doc.text(
    `APPROVED: ${receipt.schemeName} (${receipt.schemeId})`,
    54,
    141,
  );

  let y = 185;
  const rows: [string, string][] = [
    ['Application Reference ID', receipt.referenceId],
    ['Beneficiary Name', receipt.beneficiaryName],
    ['Registered Mobile', receipt.citizenMobile || '—'],
    [
      'District & State',
      [receipt.district, receipt.state].filter(Boolean).join(', ').replace(/_/g, ' ') || '—',
    ],
    ['Coverage Cap', `Rs. ${(receipt.coverageCapInr || 500000).toLocaleString('en-IN')}`],
    ['Submitted On', formatPdfDate(receipt.submittedAt)],
    ['Approved On', formatPdfDate(receipt.approvedAt || receipt.submittedAt)],
  ];

  for (const [label, val] of rows) {
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(label.toUpperCase(), 54, y);
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(val, 210, y);
    y += 24;
  }

  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', pageWidth - 150, 175, 92, 92);
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Scan to Verify Receipt', pageWidth - 104, 279, { align: 'center' });
  }

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Digitally generated receipt by Swasth Bharat Yojna (swasthbharatyojna.com)',
    54,
    404,
  );

  doc.save(`SwasthBharat-Receipt-${receipt.referenceId}.pdf`);
}
