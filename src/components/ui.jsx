import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, LoaderCircle, Search } from 'lucide-react';
import { TONE_STYLE } from '../lib/status';

/** Small building blocks shared by the signed-in pages. */

export const Card = ({ children, className = '', ...rest }) => (
  <section className={`ss-surface rounded-[22px] p-4 sm:p-6 ${className}`} {...rest}>{children}</section>
);
Card.propTypes = { children: PropTypes.node, className: PropTypes.string };

export const Eyebrow = ({ children }) => (
  <p className="text-[10px] font-extrabold uppercase tracking-[.18em]" style={{ color: 'var(--accent-strong)' }}>{children}</p>
);
Eyebrow.propTypes = { children: PropTypes.node };

export const PageTitle = ({ eyebrow, title, children, back }) => (
  <header className="space-y-2">
    {back && <BackLink to={back} />}
    {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
    <h2 className="ss-title text-2xl font-black sm:text-3xl">{title}</h2>
    {children && <p className="ss-copy text-sm">{children}</p>}
  </header>
);
PageTitle.propTypes = { eyebrow: PropTypes.node, title: PropTypes.node.isRequired, children: PropTypes.node, back: PropTypes.string };

export const BackLink = ({ to, label = 'Back', onClick }) =>
  onClick ? (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--muted)' }}>
      <ArrowLeft size={14} /> {label}
    </button>
  ) : (
    <Link to={to} className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--muted)' }}>
      <ArrowLeft size={14} /> {label}
    </Link>
  );
BackLink.propTypes = { to: PropTypes.string, label: PropTypes.string, onClick: PropTypes.func };

export const Button = ({ children, busy, className = '', variant = 'primary', ...rest }) => (
  <button
    type="button"
    disabled={busy || rest.disabled}
    className={`${variant === 'primary' ? 'ss-primary' : 'inline-flex items-center justify-center gap-2 rounded-[14px] border px-4 py-3 text-sm font-bold'} ss-press min-h-12 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    style={variant === 'primary' ? undefined : { borderColor: 'var(--border)', background: 'var(--surface)', color: variant === 'danger' ? '#dc2626' : 'var(--text)' }}
    {...rest}
  >
    {busy ? <LoaderCircle size={17} className="animate-spin" /> : null}
    {children}
  </button>
);
Button.propTypes = { children: PropTypes.node, busy: PropTypes.bool, className: PropTypes.string, variant: PropTypes.oneOf(['primary', 'secondary', 'danger']) };

export const Field = ({ id, label, hint, error, suffix, className = '', ...input }) => (
  <div className={className}>
    <label htmlFor={id} className="mb-2 block text-xs font-bold">{label}</label>
    <div className="relative">
      <input id={id} className={`ss-input min-h-12 text-sm ${suffix ? 'pr-16' : ''}`} aria-invalid={!!error} {...input} />
      {suffix && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-extrabold" style={{ color: 'var(--muted)' }}>{suffix}</span>}
    </div>
    {error ? <p className="mt-1.5 text-xs font-semibold text-red-600">{error}</p> : hint ? <p className="ss-copy mt-1.5 text-xs">{hint}</p> : null}
  </div>
);
Field.propTypes = { id: PropTypes.string.isRequired, label: PropTypes.node.isRequired, hint: PropTypes.node, error: PropTypes.node, suffix: PropTypes.node, className: PropTypes.string };

export const ErrorBox = ({ children }) =>
  children ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{children}</p> : null;
ErrorBox.propTypes = { children: PropTypes.node };

export const Notice = ({ children, tone = 'busy', icon: Icon }) => (
  <div role="status" className="flex items-start gap-2 rounded-xl p-3 text-sm font-semibold" style={TONE_STYLE[tone]}>
    {Icon && <Icon size={17} className="mt-0.5 shrink-0" />}
    <span>{children}</span>
  </div>
);
Notice.propTypes = { children: PropTypes.node, tone: PropTypes.oneOf(['good', 'busy', 'bad', 'quiet']), icon: PropTypes.elementType };

export const StatusBadge = ({ status }) => (
  <span className="inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold" style={TONE_STYLE[status.tone]}>{status.label}</span>
);
StatusBadge.propTypes = { status: PropTypes.shape({ label: PropTypes.string, tone: PropTypes.string }).isRequired };

export const Flag = ({ country, size = 24 }) => (
  <img src={country.flag} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
);
Flag.propTypes = { country: PropTypes.shape({ flag: PropTypes.string }).isRequired, size: PropTypes.number };

export const Loading = ({ label = 'Loading…' }) => (
  <div className="flex items-center justify-center gap-2 p-10 text-sm" style={{ color: 'var(--muted)' }}>
    <LoaderCircle size={17} className="animate-spin" /> {label}
  </div>
);
Loading.propTypes = { label: PropTypes.string };

export const Rows = ({ rows }) => (
  <dl className="divide-y rounded-2xl border" style={{ borderColor: 'var(--border)' }}>
    {rows.filter(Boolean).map(([label, value]) => (
      <div key={label} className="flex items-start justify-between gap-4 px-4 py-3 text-sm" style={{ borderColor: 'var(--border)' }}>
        <dt className="ss-copy">{label}</dt>
        <dd className="text-right font-bold">{value}</dd>
      </div>
    ))}
  </dl>
);
Rows.propTypes = { rows: PropTypes.array.isRequired };

/** One of a few choices as buttons; more than eight get a searchable list. */
export const Choice = ({ options, value, onChange, label, placeholder = 'Search…' }) => {
  const [query, setQuery] = useState('');
  const many = options.length > 8;
  const shown = useMemo(() => {
    const sorted = many ? [...options].sort((a, b) => a.label.localeCompare(b.label)) : options;
    const q = query.trim().toLowerCase();
    return q ? sorted.filter((o) => o.label.toLowerCase().includes(q)) : sorted;
  }, [options, many, query]);
  return (
    <fieldset>
      {label && <legend className="mb-2 block text-xs font-bold">{label}</legend>}
      {many && (
        <label className="relative mb-2 block">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={placeholder} className="ss-input min-h-11 pl-9 text-sm" aria-label={placeholder} />
        </label>
      )}
      <div className={many ? 'max-h-64 space-y-1 overflow-y-auto rounded-2xl border p-1' : 'flex flex-wrap gap-2'} style={many ? { borderColor: 'var(--border)' } : undefined}>
        {shown.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={`ss-pill flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm font-bold ${many ? 'w-full' : ''}`}
              style={on ? { borderColor: 'var(--accent)', background: 'var(--accent)', color: '#17140c' } : { borderColor: 'var(--border)', background: 'var(--surface)' }}
            >
              {o.icon}
              <span className="flex-1">{o.label}</span>
              {many && on && <Check size={15} />}
            </button>
          );
        })}
        {shown.length === 0 && <p className="ss-copy p-3 text-sm">Nothing matches “{query}”.</p>}
      </div>
    </fieldset>
  );
};
Choice.propTypes = {
  options: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string, label: PropTypes.string, icon: PropTypes.node })).isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  label: PropTypes.node,
  placeholder: PropTypes.string,
};
