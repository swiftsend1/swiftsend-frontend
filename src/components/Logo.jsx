import PropTypes from 'prop-types';

/** The SwiftSend mark on a rounded tile: gold by default, black with `dark`. */
const Logo = ({ size = 40, dark = false, className = '' }) => (
  <span className={`grid shrink-0 place-items-center ${className}`} style={{ width: size, height: size, borderRadius: size * 0.28, background: dark ? '#171717' : '#e4b638' }} aria-hidden="true">
    <svg viewBox="52 70 485 487" width={size * 0.62} height={size * 0.62}>
      <polygon fill={dark ? '#e4b638' : '#171717'} points="533,70 52,240 155,327 508,84" />
      <polygon fill={dark ? '#e4b638' : '#171717'} points="522,80 440,265 377,293 394,330 347,388 300,366 150,527 180,367" />
      <polygon fill="#ffffff" points="150,557 276,479 344,516 486,374 517,408 537,264 408,297 438,324 339,438 283,409" />
    </svg>
  </span>
);

Logo.propTypes = { size: PropTypes.number, dark: PropTypes.bool, className: PropTypes.string };

export default Logo;
