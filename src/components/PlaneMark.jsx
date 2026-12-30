import PropTypes from 'prop-types';

/**
 * The SwiftSend paper plane for use inside an <svg>, centred on (0, 0) and
 * pointing right; rotate it to fly along a path.
 */
const PlaneMark = ({ size = 28, angle = 0, x = 0, y = 0, color = '#e4b638' }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle + 45})`}>
    <g transform={`scale(${size / 485}) translate(-295 -313)`}>
      <polygon fill={color} points="533,70 52,240 155,327 508,84" />
      <polygon fill={color} points="522,80 440,265 377,293 394,330 347,388 300,366 150,527 180,367" />
      <polygon fill="#ffffff" points="150,557 276,479 344,516 486,374 517,408 537,264 408,297 438,324 339,438 283,409" />
    </g>
  </g>
);

PlaneMark.propTypes = { size: PropTypes.number, angle: PropTypes.number, x: PropTypes.number, y: PropTypes.number, color: PropTypes.string };

export default PlaneMark;
