import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export type ExportFileInput = {
  fileName: string;
  content: string;
  mimeType: string;
  dialogTitle: string;
};

/**
 * Writes the file to the cache directory and opens the native share sheet so
 * the user can save it to Files, Drive, or send it anywhere.
 */
export async function saveExportFile(
  input: ExportFileInput,
): Promise<{ error: string | null }> {
  try {
    const file = new File(Paths.cache, input.fileName);
    if (file.exists) file.delete();
    await file.write(input.content);

    const available = await Sharing.isAvailableAsync();
    if (!available) {
      return { error: 'Berbagi file tidak tersedia di perangkat ini.' };
    }

    await Sharing.shareAsync(file.uri, {
      mimeType: input.mimeType,
      dialogTitle: input.dialogTitle,
      UTI: input.mimeType === 'application/json' ? 'public.json' : 'public.comma-separated-values-text',
    });
    return { error: null };
  } catch {
    return { error: 'File gagal dibuat. Coba lagi.' };
  }
}
