import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Download, Share2 } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { Button, Card } from '../components/ui';

/** How others send to you: your username, then withdraw (or auto-withdraw) to your account. */
const ReceiveMoney = () => {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const message = `Send me money on SwiftSend: my username is @${user.handle}`;

  const share = async () => {
    if (navigator.share) {
      await navigator.share({ text: message }).catch(() => {});
      return;
    }
    await navigator.clipboard?.writeText(message);
    setCopied(true);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Card className="space-y-4 text-center">
        <p className="ss-copy text-sm">Ask the sender to search for your username in SwiftSend:</p>
        <p className="text-3xl font-black" style={{ color: 'var(--accent-strong)' }}>@{user.handle}</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={share}>{copied ? <Check size={16} /> : <Share2 size={16} />} {copied ? 'Copied' : 'Share my username'}</Button>
          <Button variant="secondary" onClick={async () => { await navigator.clipboard?.writeText(`@${user.handle}`); setCopied(true); }}><Copy size={16} /> Copy</Button>
        </div>
        <p className="ss-copy text-sm">When they pay, the money appears in your wallet and you withdraw it to your bank or mobile money.</p>
      </Card>
      <Card className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}><Download size={18} /></span>
        <div className="space-y-1">
          <b className="block text-sm">Skip pressing Withdraw</b>
          <p className="ss-copy text-sm">Turn on auto-withdraw for an account and money sent to you is paid straight into it.</p>
          <Link to="/linked-accounts" className="text-sm font-black" style={{ color: 'var(--accent-strong)' }}>Set up auto-withdraw</Link>
        </div>
      </Card>
    </div>
  );
};

export default ReceiveMoney;
