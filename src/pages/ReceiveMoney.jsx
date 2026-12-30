import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Download, QrCode, Share2 } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import Logo from '../components/Logo';
import { Button, Card, Flag } from '../components/ui';
import { countryOf } from '../data/countries';

/** Your "pay me" card: a username and QR code that open SwiftSend ready to send to you. */
const ReceiveMoney = () => {
  const { user } = useAuth();
  const country = countryOf(user.countryCode);
  const link = `${window.location.origin}/send?to=${country.code}&handle=${encodeURIComponent(user.handle)}`;
  const message = `Send me money on SwiftSend: I'm @${user.handle}`;
  const [qr, setQr] = useState(null);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    let current = true;
    import('qrcode')
      .then(({ default: QRCode }) => QRCode.toDataURL(link, { width: 480, margin: 1, color: { dark: '#171717', light: '#ffffff' } }))
      .then((url) => current && setQr(url))
      .catch(() => current && setQr(null));
    return () => { current = false; };
  }, [link]);

  const copy = async (what, text) => {
    await navigator.clipboard?.writeText(text);
    setCopied(what);
    setTimeout(() => setCopied(null), 2000);
  };

  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title: 'Pay me on SwiftSend', text: message, url: link }).catch(() => {});
    } else {
      await copy('link', `${message} ${link}`);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <section className="ss-enter relative overflow-hidden rounded-[28px] p-6 text-[#17140c] shadow-xl sm:p-8" style={{ background: 'linear-gradient(135deg,#f1cf6a 0%,#e4b638 45%,#b98a1c 100%)' }}>
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/20 blur-2xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <Logo size={34} dark />
              <span className="text-sm font-black tracking-tight">Pay me on SwiftSend</span>
            </div>
            <p className="mt-6 truncate text-lg font-bold">{user.name}</p>
            <p className="truncate text-4xl font-black tracking-tight sm:text-5xl">@{user.handle}</p>
            <p className="mt-3 flex items-center gap-2 text-sm font-bold"><Flag country={country} size={20} /> Receives in {country.currency}</p>
          </div>
          <div className="mx-auto shrink-0 rounded-3xl bg-white p-3 shadow-lg sm:mx-0">
            {qr ? <img src={qr} alt={`QR code to send money to @${user.handle}`} width={168} height={168} className="h-[168px] w-[168px]" /> : <span className="grid h-[168px] w-[168px] place-items-center text-neutral-400"><QrCode size={40} /></span>}
            <p className="mt-1 text-center text-[10px] font-black uppercase tracking-wider text-neutral-500">Scan to pay me</p>
          </div>
        </div>
      </section>

      <div className="grid gap-2 sm:grid-cols-3">
        <Button onClick={share}><Share2 size={16} /> Share my card</Button>
        <Button variant="secondary" onClick={() => copy('link', link)}>{copied === 'link' ? <Check size={16} /> : <Copy size={16} />} {copied === 'link' ? 'Link copied' : 'Copy link'}</Button>
        {qr ? (
          <a href={qr} download={`swiftsend-${user.handle}.png`} className="ss-press inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border px-5 text-sm font-black" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}><Download size={16} /> Save QR code</a>
        ) : <span />}
      </div>

      <Card className="space-y-3">
        <h3 className="text-base font-extrabold">How it works</h3>
        <ol className="ss-copy list-decimal space-y-1.5 pl-5 text-sm">
          <li>The sender scans your code or opens your link. SwiftSend opens with your username already filled in.</li>
          <li>They pay with their mobile money or bank.</li>
          <li>The money waits in your wallet until you withdraw it, or goes straight to your account with auto-withdraw.</li>
        </ol>
        <p className="ss-copy text-sm">They can also search for <b style={{ color: 'var(--text)' }}>@{user.handle}</b> when they send.</p>
        <Link to="/linked-accounts" className="inline-block text-sm font-black" style={{ color: 'var(--accent-strong)' }}>Set up auto-withdraw</Link>
      </Card>
    </div>
  );
};

export default ReceiveMoney;
