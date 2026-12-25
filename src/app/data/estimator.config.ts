/**
 * Interior budget planner (Contact page).
 *
 * ⚠ SAMPLE RATES — replace the `min` and `max` of each level with SBS PROJECTS' real indicative ranges
 * and set `ratesAreSample: false`, or set `enabled: false` to hide the planner.
 */
export const ESTIMATOR = {
  enabled: true,
  ratesAreSample: true,

  homeTypes: [
    { id: '1bhk', label: '1 BHK', area: 650 },
    { id: '2bhk', label: '2 BHK', area: 1050 },
    { id: '3bhk', label: '3 BHK', area: 1500 },
    { id: '4bhk', label: '4 BHK', area: 2100 },
    { id: 'villa', label: 'Villa or bungalow', area: 3200 },
    { id: 'office', label: 'Office or shop', area: 1200 },
  ],

  /** Carpet-area limits for the slider (sq ft). */
  area: { min: 300, max: 6000, step: 50 },

  /** Finish levels with an indicative ₹ per sq ft range (SAMPLE VALUES). */
  levels: [
    { id: 'simple', label: 'Simple', note: 'Standard finishes and essential storage', min: 1200, max: 1600 },
    { id: 'detailed', label: 'Detailed', note: 'Wall design, false ceiling and better hardware', min: 1800, max: 2600 },
    { id: 'bespoke', label: 'Bespoke', note: 'Made-to-measure furniture and full site work', min: 2800, max: 4200 },
  ],
};
