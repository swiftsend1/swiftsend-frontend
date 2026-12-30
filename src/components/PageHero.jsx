import PropTypes from 'prop-types';

/** The opening of a public page: a big left-aligned headline and a short lead. */
const PageHero = ({ title, accent, children }) => (
  <header className="max-w-4xl py-10 sm:py-16">
    <h1 className="ss-title text-5xl font-extrabold leading-[.92] tracking-[-.045em] sm:text-7xl">
      {title}{accent && <> <span style={{ color: 'var(--accent-strong)' }}>{accent}</span></>}
    </h1>
    {children && <p className="ss-copy mt-6 max-w-2xl text-lg leading-8">{children}</p>}
  </header>
);

PageHero.propTypes = { title: PropTypes.string.isRequired, accent: PropTypes.string, children: PropTypes.node };

export default PageHero;
