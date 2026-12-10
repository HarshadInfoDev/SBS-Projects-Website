/**
 * Interior budget estimator (homepage + Packages page).
 *
 * ⚠ SAMPLE RATES — replace `ratePerSqFt` with SBS PROJECTS' real indicative ranges
 * before launch, or set `enabled: false` to hide the estimator.
 */
export const ESTIMATOR = {
  enabled: true,
  ratesAreSample: true,

  homeTypes: [
    { id: '1bhk', label: '1 BHK', area: 650 },
    { id: '2bhk', label: '2 BHK', area: 1050 },
    { id: '3bhk', label: '3 BHK', area: 1500 },
    { id: '4bhk', label: '4 BHK', area: 2100 },
    { id: 'villa', label: 'Villa / Bungalow', area: 3200 },
    { id: 'office', label: 'Office / Shop', area: 1200 },
  ],

  /** Carpet-area limits for the slider (sq ft). */
  area: { min: 300, max: 6000, step: 50 },

  /** Indicative ₹ per sq ft range for each package (SAMPLE VALUES). */
  ratePerSqFt: {
    essential: { min: 1200, max: 1600 },
    signature: { min: 1800, max: 2600 },
    'turnkey-luxe': { min: 2800, max: 4200 },
  } as Record<string, { min: number; max: number }>,
};
