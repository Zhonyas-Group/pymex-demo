import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const sourceRoot = path.resolve('src');
const confirmDialogPath = path.normalize('src/components/ConfirmDialog.tsx');

async function collectTsxFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async entry => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectTsxFiles(entryPath);
    return entry.isFile() && entry.name.endsWith('.tsx') ? [entryPath] : [];
  }));
  return files.flat();
}

const failures = [];
const dialogFiles = [];
let dialogCount = 0;

for (const filePath of await collectTsxFiles(sourceRoot)) {
  const source = await readFile(filePath, 'utf8');
  const dialogs = [...source.matchAll(/role=["']dialog["']/g)];
  if (dialogs.length === 0) continue;

  const relativePath = path.normalize(path.relative(process.cwd(), filePath));
  dialogFiles.push(relativePath);
  dialogCount += dialogs.length;

  for (const [index, dialog] of dialogs.entries()) {
    const roleIndex = dialog.index ?? 0;
    const tagStart = source.lastIndexOf('<', roleIndex);
    const tagEnd = source.indexOf('>', roleIndex);
    const openingTag = source.slice(tagStart, tagEnd + 1);
    const location = `${relativePath} (diálogo ${index + 1})`;
    if (!/aria-labelledby=|aria-label=/.test(openingTag)) failures.push(`${location}: falta un nombre accesible.`);
    if (!/aria-modal=["']true["']/.test(openingTag)) failures.push(`${location}: falta aria-modal="true".`);
  }

  if (relativePath === confirmDialogPath) {
    const requiredBehaviors = [
      ['trampa de foco', "e.key === 'Tab'"],
      ['cierre con Escape', "e.key === 'Escape'"],
      ['retorno del foco', 'previouslyFocused?.focus()'],
      ['bloqueo de desplazamiento', "document.body.style.overflow = 'hidden'"],
    ];
    for (const [label, marker] of requiredBehaviors) {
      if (!source.includes(marker)) failures.push(`${relativePath}: falta ${label}.`);
    }
  } else if (!source.includes('useModalDialog')) {
    failures.push(`${relativePath}: debe adoptar useModalDialog.`);
  } else if (/const\s+\w+\s*=\s*useModalDialog/.test(source)) {
    failures.push(`${relativePath}: debe extraer dialogRef del resultado de useModalDialog antes de asignarlo a ref.`);
  }
}

if (failures.length > 0) {
  console.error('Inventario de diálogos rechazado:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Inventario de diálogos aprobado: ${dialogCount} diálogos en ${dialogFiles.length} archivos.`);
}
