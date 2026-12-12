// Never infer a clinical measurement from the position or magnitude of a number.
export function personalEntries<T extends { id: string }>(entries: T[]): T[] {
  return entries.filter(entry => entry.id !== 'sample-1');
}

function splitRow(row: string, delimiter: string): string[] {
  const cells: string[] = [];
  let quoted = false;
  let cell = '';
  for (let i = 0; i < row.length; i++) {
    const ch = row[i];
    if (ch === '"') {
      if (quoted && row[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (ch === delimiter && !quoted) {
      cells.push(cell.trim());
      cell = '';
    } else cell += ch;
  }
  if (quoted) throw new Error('Unsupported quoted or multiline CSV field.');
  return [...cells, cell.trim()];
}

export function parseGlucoseCsv(text: string) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n?|\n/).filter(line => line.trim());
  const header = lines.findIndex(line => /glucose/i.test(line) && /mg\s*\/?\s*dl/i.test(line));
  if (header < 0) throw new Error('Select a CSV with a glucose column explicitly labelled mg/dL.');
  const delimiter = [',', ';', '\t'].map(d => ({ d, count: splitRow(lines[header], d).length }))
    .sort((a, b) => b.count - a.count)[0].d;
  const fields = splitRow(lines[header], delimiter);
  const names = fields.map(s => s.toLowerCase().replace(/[\s_()[\]\/-]/g, ''));
  const glucose = names.flatMap((s, i) =>
    /^(historic|historical|sensor|blood|interstitial|cgm)?glucosemgdl$/.test(s) ? [i] : []);
  if (glucose.length !== 1) throw new Error('Choose a single glucose (mg/dL) column. Check the header and units.');
  const index = glucose[0];
  const timeIndex = names.findIndex(s => ['devicetimestamp', 'timestamp', 'datetime'].includes(s));
  const seen = new Set<string>();
  const values: number[] = [];
  let blanks = 0;
  for (const row of lines.slice(header + 1)) {
    const cells = splitRow(row, delimiter);
    if (cells.length !== fields.length) throw new Error('CSV rows must match the header width.');
    const raw = cells[index];
    if (!raw) {
      blanks++;
      continue;
    }
    if (!/^\d+(\.\d+)?$/.test(raw) || !Number.isFinite(Number(raw)) || Number(raw) <= 0) {
      throw new Error('Non-numeric or invalid glucose result. Review the file before importing.');
    }
    if (timeIndex >= 0) {
      const time = cells[timeIndex];
      if (!time || seen.has(time)) throw new Error('Missing or duplicate timestamp. Review the source records.');
      seen.add(time);
    }
    values.push(Number(raw));
  }
  if (values.length < 3) throw new Error('At least three glucose readings are required.');
  const percent = (check: (v: number) => boolean) => Math.round(100 * values.filter(check).length / values.length);
  return {
    column: fields[index], preview: values.slice(0, 3), blanks,
    readings: values.length,
    avgMgDl: Math.round(values.reduce((sum, v) => sum + v, 0) / values.length),
    tirPercent: percent(v => v >= 70 && v <= 180),
    below70Percent: percent(v => v < 70),
    above180Percent: percent(v => v > 180),
  };
}
