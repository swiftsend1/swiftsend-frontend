import PropTypes from 'prop-types';

/** The heading block at the top of a public page. */
const PageHero = ({ eyebrow, title, children }) => (
  <header className="mx-auto max-w-3xl space-y-3 py-8 text-center sm:py-14">
    <p className="text-[10px] font-extrabold uppercase tracking-[.2em]" style={{ color: 'var(--accent-strong)' }}>{eyebrow}</p>
    <h1 className="ss-title text-4xl font-black tracking-tight sm:text-5xl">{title}</h1>
    {children && <p className="ss-copy mx-auto max-w-2xl text-base leading-7">{children}</p>}
  </header>
);

PageHero.propTypes = { eyebrow: PropTypes.string.isRequired, title: PropTypes.string.isRequired, children: PropTypes.node };

export default PageHero;
