import { formatDisplayDate } from '../data/sampleStudyData';
import { StudyReportData } from '../types/study';

function toPdfAscii(input: string): string {
  return String(input ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022|\u00B7/g, '*')
    .replace(/\u2192/g, '->')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfLiteral(input: string): string {
  return toPdfAscii(input)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function truncateAscii(input: string, maxLen: number): string {
  const clean = toPdfAscii(input).trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(1, maxLen - 3))}...`;
}

function hexToRgbUnit(hex: string): [number, number, number] {
  const normalized = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return [0.23, 0.51, 0.96];
  }
  const r = parseInt(normalized.slice(0, 2), 16) / 255;
  const g = parseInt(normalized.slice(2, 4), 16) / 255;
  const b = parseInt(normalized.slice(4, 6), 16) / 255;
  return [
    Number(r.toFixed(3)),
    Number(g.toFixed(3)),
    Number(b.toFixed(3)),
  ];
}

function formatDurationLabel(minutes: number): string {
  const hrs = (minutes / 60).toFixed(1);
  return `${hrs} hrs (${minutes} min)`;
}

/**
 * Generates a valid, spec-compliant PDF 1.4 binary document using built-in
 * Helvetica / Helvetica-Bold fonts so zero external PDF dependencies are required.
 */
export function buildStudyReportPdfBytes(report: StudyReportData): Uint8Array {
  const pageWidth = 595; // A4 width in pt
  const pageHeight = 842; // A4 height in pt
  const margin = 44;
  const contentWidth = pageWidth - margin * 2; // 507 pt

  const pages: string[] = [];
  let cmds: string[] = [];
  let y = pageHeight - margin;

  const pushText = (
    x: number,
    yPos: number,
    text: string,
    options?: {
      font?: 'F1' | 'F2';
      size?: number;
      color?: [number, number, number];
    }
  ) => {
    const font = options?.font ?? 'F1';
    const size = options?.size ?? 10;
    const [r, g, b] = options?.color ?? [0.06, 0.09, 0.16];
    cmds.push(
      `BT /${font} ${size} Tf ${r} ${g} ${b} rg 1 0 0 1 ${x.toFixed(
        2
      )} ${yPos.toFixed(2)} Tm (${escapePdfLiteral(text)}) Tj ET`
    );
  };

  const pushRect = (
    x: number,
    yPos: number,
    w: number,
    h: number,
    options: {
      fill?: [number, number, number];
      stroke?: [number, number, number];
      lineWidth?: number;
    }
  ) => {
    const parts: string[] = [];
    if (options.fill) {
      parts.push(
        `${options.fill[0]} ${options.fill[1]} ${options.fill[2]} rg`
      );
    }
    if (options.stroke) {
      parts.push(
        `${options.stroke[0]} ${options.stroke[1]} ${options.stroke[2]} RG`
      );
      parts.push(`${options.lineWidth ?? 0.75} w`);
    }
    const op = options.fill && options.stroke ? 'B' : options.fill ? 'f' : 'S';
    parts.push(
      `${x.toFixed(2)} ${yPos.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(
        2
      )} re ${op}`
    );
    cmds.push(parts.join(' '));
  };

  const pushLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: [number, number, number] = [0.85, 0.89, 0.94],
    width = 0.75
  ) => {
    cmds.push(
      `${width} w ${color[0]} ${color[1]} ${color[2]} RG ${x1.toFixed(
        2
      )} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`
    );
  };

  const startNewPage = (continuedTitle?: string) => {
    if (cmds.length > 0) {
      pages.push(cmds.join('\n'));
    }
    cmds = [];
    y = pageHeight - margin;
    if (continuedTitle) {
      pushText(margin, y, continuedTitle, {
        font: 'F2',
        size: 11,
        color: [0.15, 0.39, 0.92],
      });
      y -= 18;
      pushLine(margin, y, pageWidth - margin, y);
      y -= 18;
    }
  };

  // --- Header Banner ---
  pushRect(margin, y - 58, contentWidth, 58, {
    fill: [0.93, 0.96, 1.0],
    stroke: [0.8, 0.87, 0.98],
    lineWidth: 0.9,
  });
  pushText(margin + 16, y - 24, 'StudySprint - Study Analytics Report', {
    font: 'F2',
    size: 16,
    color: [0.06, 0.09, 0.17],
  });
  pushText(
    margin + 16,
    y - 43,
    `${report.periodLabel}  |  ${formatDisplayDate(
      report.startDate
    )} to ${formatDisplayDate(report.endDate)}`,
    {
      font: 'F1',
      size: 10,
      color: [0.28, 0.33, 0.41],
    }
  );
  y -= 72;

  pushText(
    margin,
    y,
    `Report generated: ${report.generatedDisplay}  |  Source: Saved StudySprint session records`,
    {
      font: 'F1',
      size: 8.5,
      color: [0.39, 0.45, 0.55],
    }
  );
  y -= 20;

  // --- Summary KPI Grid (2 rows x 3 cols) ---
  pushText(margin, y, 'Summary Overview', {
    font: 'F2',
    size: 12,
    color: [0.06, 0.09, 0.17],
  });
  y -= 12;

  const boxGap = 10;
  const boxW = (contentWidth - boxGap * 2) / 3;
  const boxH = 48;

  const mostStudiedLabel =
    report.mostStudiedSubjects.length === 0
      ? 'No records'
      : report.mostStudiedSubjects.length === 1
      ? report.mostStudiedSubjects[0]
      : `${report.mostStudiedSubjects[0]} (+${
          report.mostStudiedSubjects.length - 1
        } tie)`;

  const kpis: Array<{ label: string; value: string; sub: string }> = [
    {
      label: 'Total Study Time',
      value: `${report.totalHours.toFixed(1)} hrs`,
      sub: `${report.totalMinutes} minutes logged`,
    },
    {
      label: 'Study Sessions',
      value: `${report.sessionCount}`,
      sub: `${report.activeDaysCount} active study ${
        report.activeDaysCount === 1 ? 'day' : 'days'
      }`,
    },
    {
      label: 'Average Session',
      value:
        report.sessionCount > 0 ? `${report.averageSessionMinutes} min` : '-',
      sub: 'Mean duration per log',
    },
    {
      label: 'Weekly Goal Progress',
      value:
        report.weeklyGoalCompletionPct !== null
          ? `${report.weeklyGoalCompletionPct}%`
          : 'Weekly mode only',
      sub: `Target: ${report.weeklyGoalHours} hrs / week`,
    },
    {
      label: 'Most Studied Subject',
      value: truncateAscii(mostStudiedLabel, 24),
      sub:
        report.mostStudiedMinutes > 0
          ? formatDurationLabel(report.mostStudiedMinutes)
          : 'No study records',
    },
    {
      label: 'Overall Confidence',
      value:
        report.overallAvgConfidence !== null
          ? `${report.overallAvgConfidence.toFixed(1)} / 5.0`
          : 'Not available',
      sub:
        report.overallAvgConfidence !== null
          ? 'Mean confidence in period'
          : 'Requires logged sessions',
    },
  ];

  kpis.forEach((kpi, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const bx = margin + col * (boxW + boxGap);
    const by = y - row * (boxH + boxGap) - boxH;
    pushRect(bx, by, boxW, boxH, {
      fill: [0.98, 0.99, 1.0],
      stroke: [0.85, 0.89, 0.95],
      lineWidth: 0.75,
    });
    pushText(bx + 10, by + 34, kpi.label, {
      font: 'F1',
      size: 8,
      color: [0.39, 0.45, 0.55],
    });
    pushText(bx + 10, by + 18, kpi.value, {
      font: 'F2',
      size: 11,
      color: [0.06, 0.09, 0.17],
    });
    pushText(bx + 10, by + 6, kpi.sub, {
      font: 'F1',
      size: 7.5,
      color: [0.45, 0.51, 0.6],
    });
  });

  y -= boxH * 2 + boxGap + 24;

  // --- Subject Breakdown Table & Visual Bars ---
  pushText(margin, y, 'Subject-Wise Study Breakdown & Confidence', {
    font: 'F2',
    size: 12,
    color: [0.06, 0.09, 0.17],
  });
  y -= 14;

  if (report.subjectRows.length === 0) {
    pushRect(margin, y - 48, contentWidth, 48, {
      fill: [0.98, 0.99, 1.0],
      stroke: [0.86, 0.9, 0.95],
    });
    pushText(
      margin + 14,
      y - 28,
      'No study sessions found in this date range. Log sessions to populate subject analytics.',
      {
        font: 'F1',
        size: 9.5,
        color: [0.39, 0.45, 0.55],
      }
    );
    y -= 64;
  } else {
    const drawTableHeader = () => {
      pushRect(margin, y - 22, contentWidth, 22, {
        fill: [0.94, 0.96, 0.99],
        stroke: [0.84, 0.88, 0.94],
      });
      pushText(margin + 10, y - 14, 'Subject', {
        font: 'F2',
        size: 8.5,
        color: [0.2, 0.25, 0.33],
      });
      pushText(margin + 218, y - 14, 'Share Bar', {
        font: 'F2',
        size: 8.5,
        color: [0.2, 0.25, 0.33],
      });
      pushText(margin + 332, y - 14, 'Time', {
        font: 'F2',
        size: 8.5,
        color: [0.2, 0.25, 0.33],
      });
      pushText(margin + 402, y - 14, 'Logs', {
        font: 'F2',
        size: 8.5,
        color: [0.2, 0.25, 0.33],
      });
      pushText(margin + 446, y - 14, 'Confidence', {
        font: 'F2',
        size: 8.5,
        color: [0.2, 0.25, 0.33],
      });
      y -= 22;
    };

    drawTableHeader();

    for (const row of report.subjectRows) {
      if (y - 26 < margin + 36) {
        startNewPage('StudySprint - Subject Breakdown (continued)');
        drawTableHeader();
      }

      pushRect(margin, y - 26, contentWidth, 26, {
        stroke: [0.9, 0.93, 0.96],
        lineWidth: 0.5,
      });

      const barColor = hexToRgbUnit(row.colorHex);
      pushRect(margin + 10, y - 16, 7, 7, { fill: barColor });
      pushText(margin + 23, y - 15.5, truncateAscii(row.subject, 30), {
        font: 'F1',
        size: 9,
        color: [0.06, 0.09, 0.17],
      });

      // Visual proportional bar
      const trackW = 82;
      pushRect(margin + 218, y - 16, trackW, 7, {
        fill: [0.92, 0.94, 0.97],
      });
      const fillW = Math.max(2, (row.sharePct / 100) * trackW);
      pushRect(margin + 218, y - 16, fillW, 7, { fill: barColor });
      pushText(margin + 304, y - 15.5, `${row.sharePct}%`, {
        font: 'F1',
        size: 8,
        color: [0.39, 0.45, 0.55],
      });

      pushText(margin + 332, y - 15.5, `${row.totalHours.toFixed(1)}h`, {
        font: 'F2',
        size: 9,
        color: [0.06, 0.09, 0.17],
      });
      pushText(margin + 408, y - 15.5, `${row.sessionCount}`, {
        font: 'F1',
        size: 9,
        color: [0.28, 0.33, 0.41],
      });
      pushText(
        margin + 448,
        y - 15.5,
        row.avgConfidence !== null ? `${row.avgConfidence.toFixed(1)} / 5` : '-',
        {
          font: 'F1',
          size: 9,
          color: [0.2, 0.25, 0.33],
        }
      );

      y -= 26;
    }
  }

  // Footer note on final page
  pushLine(margin, margin + 20, pageWidth - margin, margin + 20);
  pushText(
    margin,
    margin + 7,
    'Generated locally by StudySprint  |  Privacy-safe summary (no personal profile identifiers included)',
    {
      font: 'F1',
      size: 8,
      color: [0.45, 0.51, 0.6],
    }
  );

  if (cmds.length > 0) {
    pages.push(cmds.join('\n'));
  }

  // Assemble PDF objects with exact ASCII byte offsets
  const objects: string[] = [];
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  const pageObjNumbers: number[] = [];
  let nextObjNum = 5;
  const pageAndStreamObjects: string[] = [];

  for (const contentStream of pages) {
    const contentObjNum = nextObjNum;
    const pageObjNum = nextObjNum + 1;
    nextObjNum += 2;
    pageObjNumbers.push(pageObjNum);

    pageAndStreamObjects.push(
      `${contentObjNum} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`
    );
    pageAndStreamObjects.push(
      `${pageObjNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjNum} 0 R >>\nendobj\n`
    );
  }

  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjNumbers
      .map((n) => `${n} 0 R`)
      .join(' ')}] /Count ${pageObjNumbers.length} >>\nendobj\n`
  );
  objects.push(
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n'
  );
  objects.push(
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n'
  );
  objects.push(...pageAndStreamObjects);

  const header = '%PDF-1.4\n';
  let body = header;
  const offsets: number[] = [0];

  for (const objStr of objects) {
    offsets.push(body.length);
    body += objStr;
  }

  const xrefOffset = body.length;
  let xref = `xref\n0 ${objects.length + 1}\n`;
  xref += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  const fullPdfString = body + xref + trailer;

  const bytes = new Uint8Array(fullPdfString.length);
  for (let i = 0; i < fullPdfString.length; i += 1) {
    bytes[i] = fullPdfString.charCodeAt(i) & 0xff;
  }
  return bytes;
}

export function downloadStudyReportPdf(report: StudyReportData): string {
  const filename = `studysprint-${report.mode}-report-${report.startDate}-to-${report.endDate}.pdf`;
  const bytes = buildStudyReportPdfBytes(report);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/pdf',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
