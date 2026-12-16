// Resolve a country's flag SVG. A few territories (e.g. Kosovo, Western Sahara)
// have no SVG in src/images/svg; webpack's require throws for those, so we
// return "" and let the caller render a placeholder instead of crashing.
export const flagUrl = (code3?: string): string => {
  if (!code3) return "";
  try {
    return require(`@/images/svg/${code3.toLowerCase()}.svg`);
  } catch (e) {
    return "";
  }
};

export const flagBackground = (country: any): string => {
  const url = flagUrl(country && country.code3);
  return url ? `url(${url})` : "";
};
