import { ABOUT, TESTIMONIALS } from './content.data';
import { VIDEOS } from './media.config';
import { PACKAGES_ARE_SAMPLE, PACKAGE_FAQS } from './packages.data';
import { PROJECTS } from './projects.data';
import { SITE, canShow, isPlaceholder } from './site.config';

/**
 * What visitors may see, worked out from the data files and SITE.showSampleContent.
 * Pages read these instead of the raw data wherever the content can still be a sample.
 */
const projectIsSample = (p: (typeof PROJECTS)[number]): boolean => [p.name, p.year, p.area].some(isPlaceholder);

export const VISIBLE_PROJECTS = PROJECTS.filter((p) => canShow(projectIsSample(p)));
export const PROJECTS_ARE_SAMPLE = VISIBLE_PROJECTS.some(projectIsSample);

export const VISIBLE_TESTIMONIALS = TESTIMONIALS.filter((t) => canShow(t.isSample));

export const SHOW_PACKAGES = canShow(PACKAGES_ARE_SAMPLE);
/** Questions about packages make sense only while the packages are on the page. */
export const VISIBLE_FAQS = PACKAGE_FAQS.filter((f) => SHOW_PACKAGES || !f.aboutPackages).map((f) => ({
  question: f.question,
  answer: SHOW_PACKAGES && f.packageNote ? `${f.answer} ${f.packageNote}` : f.answer,
}));

export const SHOW_VIDEO = canShow(!VIDEOS.showreel.youtube);

export const VISIBLE_HOURS = SITE.hours.filter((h) => canShow(isPlaceholder(h.time)));

export const SHOW_FOUNDER_STORY = canShow(isPlaceholder(ABOUT.founderStory));
export const SHOW_MISSION_VISION = canShow(ABOUT.missionVisionAreDrafts);

const stats = [
  { label: 'Projects delivered', value: SITE.stats.projects as string },
  { label: 'Years experience', value: SITE.stats.years as string },
  { label: 'In-house factory', value: '1' },
].filter((s) => canShow(isPlaceholder(s.value)));
/** One number on its own looks unfinished, so the row needs at least two. */
export const VISIBLE_STATS = stats.length > 1 ? stats : [];
