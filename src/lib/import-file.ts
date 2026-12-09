import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';

const MAX_BACKUP_SIZE = 10 * 1024 * 1024;

export type PickBackupResult = {
  /** `null` means the picker was canceled. */
  raw: string | null;
  name: string | null;
  error: string | null;
};

export async function pickBackupFile(): Promise<PickBackupResult> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/plain', 'application/octet-stream'],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled) return { raw: null, name: null, error: null };

    const asset = result.assets[0];
    if (!asset) return { raw: null, name: null, error: null };

    if (typeof asset.size === 'number' && asset.size > MAX_BACKUP_SIZE) {
      return { raw: null, name: asset.name, error: 'File terlalu besar (maksimal 10 MB).' };
    }

    const raw = await new File(asset.uri).text();
    return { raw, name: asset.name, error: null };
  } catch {
    return { raw: null, name: null, error: 'File tidak bisa dibaca. Coba pilih file lain.' };
  }
}
