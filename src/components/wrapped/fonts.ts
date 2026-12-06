import "@fontsource-variable/unbounded"

/**
 * Faces `/wrapped` sets its type and prints in: Unbounded for headlines and
 * numbers, the site's Plus Jakarta Sans for the small talk around them and
 * DM Sans for lines, both already loaded by the site.
 */
export const FONT = {
  unbounded: '"Unbounded Variable", ui-sans-serif, system-ui, sans-serif',
  accent: '"Plus Jakarta Sans Variable", ui-sans-serif, system-ui, sans-serif',
  sans: '"DM Sans Variable", ui-sans-serif, system-ui, sans-serif',
} as const
