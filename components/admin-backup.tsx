'use client';

import { useRef, useState } from 'react';
import { Download, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export function AdminBackup() {
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const clearFile = () => {
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const exportBackup = async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/admin/backup');
      if (!response.ok) throw new Error('Failed to export settings');
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = `yasirmail-settings-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error(error);
      toast.error('Gagal mengekspor pengaturan.');
    } finally {
      setBusy(false);
    }
  };

  const importBackup = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const response = await fetch('/api/admin/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: await file.text(),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        toast.error(data.error || 'Gagal mengimpor pengaturan.');
        return;
      }
      toast.success('Pengaturan diimpor. Memuat ulang...');
      clearFile();
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error(error);
      toast.error('Gagal mengimpor pengaturan.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
      <h2 className="text-lg font-semibold text-white">Export & Import Pengaturan</h2>
      <p className="text-sm text-white/60">
        Pindahkan pengaturan antara Vercel dan Cloudflare. Email, API key, dan APP URL tidak ikut.
      </p>
      <p className="mt-3 rounded-lg border border-yellow-500/60 bg-yellow-500/10 px-3 py-2 text-sm font-semibold text-white">
        File berisi token bot Telegram, secret OAuth, dan password IMAP. Jangan dibagikan.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={exportBackup} disabled={busy}>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
        <Button variant="secondary" onClick={() => inputRef.current?.click()} disabled={busy}>
          <Upload className="mr-2 h-4 w-4" />
          Import
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          aria-label="File backup pengaturan"
          className="hidden"
          onChange={(event) => setFile(event.target.files?.[0] || null)}
        />
      </div>
      {file && (
        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="break-all text-sm text-white/80">
            Timpa pengaturan sekarang dengan isi <span className="font-mono">{file.name}</span>?
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={importBackup} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Ya, timpa'}
            </Button>
            <Button variant="secondary" onClick={clearFile} disabled={busy}>
              Batal
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
