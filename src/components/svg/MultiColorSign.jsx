/** Багатоколірний дорожній знак: вписується у width × height. */
function MultiColorSign({ config, ...svgProps }) {
  return (
    <svg viewBox={config.viewBox} {...svgProps}>
      {config.paths.map((path, index) => (
        <path
          key={index}
          d={path.d}
          fill={path.color}
          transform={path.transform || ""}
          fillRule={path.fillRule || "nonzero"}
        />
      ))}
    </svg>
  );
}

export default MultiColorSign;
