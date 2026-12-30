'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

type Blocklist = { senders: string[]; addresses: string[] };

const toLines = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean);

const FIELD_CLASS =
  'mt-3 min-h-28 w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 font-mono text-sm text-white placeholder:text-white/40';

export function AdminBlocklist() {
  const [senders, setSenders] = useState('');
  const [addresses, setAddresses] = useState('');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  const apply = (data: Blocklist) => {
    setSenders(data.senders.join('\n'));
    setAddresses(data.addresses.join('\n'));
  };

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/admin/blocklist');
        if (!response.ok) throw new Error('Failed to load blocklist');
        apply((await response.json()) as Blocklist);
        setReady(true);
      } catch (error) {
        console.error(error);
        toast.error('Gagal memuat daftar blokir.');
      }
    };
    load();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/admin/blocklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senders: toLines(senders), addresses: toLines(addresses) }),
      });
      if (!response.ok) throw new Error('Failed to save blocklist');
      apply((await response.json()) as Blocklist);
      toast.success('Daftar blokir disimpan.');
    } catch (error) {
      console.error(error);
      toast.error('Gagal menyimpan daftar blokir.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Daftar Blokir</h2>
          <p className="text-sm text-white/60">
            Email yang cocok dibuang tanpa disimpan. Tulis satu aturan per baris.
          </p>
        </div>
        <Button onClick={save} disabled={!ready || saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Simpan Blokir'}
        </Button>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="blocked-senders" className="text-xs font-semibold uppercase tracking-widest text-white/60">
            Pengirim
          </label>
          <textarea
            id="blocked-senders"
            value={senders}
            onChange={(event) => setSenders(event.target.value)}
            disabled={!ready}
            placeholder={'spam@contoh.com\ncontoh.com\nPromo Toko'}
            className={FIELD_CLASS}
          />
          <p className="mt-2 text-xs text-white/50">
            Bisa alamat email, domain (termasuk subdomainnya), atau bagian dari nama pengirim.
          </p>
        </div>
        <div>
          <label htmlFor="blocked-addresses" className="text-xs font-semibold uppercase tracking-widest text-white/60">
            Alamat Penerima
          </label>
          <textarea
            id="blocked-addresses"
            value={addresses}
            onChange={(event) => setAddresses(event.target.value)}
            disabled={!ready}
            placeholder={'admin\nsupport\ninfo@domainmu.com'}
            className={FIELD_CLASS}
          />
          <p className="mt-2 text-xs text-white/50">
            Tanpa @ berlaku di semua domain. Alamat lengkap hanya berlaku di domain itu.
          </p>
        </div>
      </div>
    </div>
  );
}
