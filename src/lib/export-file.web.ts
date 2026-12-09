import type { ExportFileInput } from '@/lib/export-file';

/** Triggers a browser download for the generated file. */
export async function saveExportFile(
  input: ExportFileInput,
): Promise<{ error: string | null }> {
  try {
    const blob = new Blob([input.content], { type: `${input.mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = input.fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return { error: null };
  } catch {
    return { error: 'Unduhan gagal dimulai. Coba lagi.' };
  }
}
