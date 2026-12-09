const MAX_BACKUP_SIZE = 10 * 1024 * 1024;

export type PickBackupResult = {
  /** `null` means the picker was canceled. */
  raw: string | null;
  name: string | null;
  error: string | null;
};

/**
 * The browser picker is built by hand instead of using expo-document-picker so
 * canceling the dialog resolves the promise instead of leaving it hanging.
 */
export function pickBackupFile(): Promise<PickBackupResult> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json,.txt,text/plain';
    input.style.display = 'none';

    let settled = false;
    const finish = (result: PickBackupResult) => {
      if (settled) return;
      settled = true;
      input.remove();
      resolve(result);
    };

    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) {
        finish({ raw: null, name: null, error: null });
        return;
      }
      if (file.size > MAX_BACKUP_SIZE) {
        finish({ raw: null, name: file.name, error: 'File terlalu besar (maksimal 10 MB).' });
        return;
      }
      file
        .text()
        .then((raw) => finish({ raw, name: file.name, error: null }))
        .catch(() => finish({ raw: null, name: file.name, error: 'File tidak bisa dibaca.' }));
    });

    input.addEventListener('cancel', () => finish({ raw: null, name: null, error: null }));

    document.body.appendChild(input);
    input.click();
  });
}
