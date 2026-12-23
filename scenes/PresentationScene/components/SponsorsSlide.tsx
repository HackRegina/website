import type { ISponsor } from '@/fetch/organizations';
import { TIER_ORDER } from '@/scenes/components/SponsorSections/constants';
import { SlideHeading } from './SlideHeading';
import { SupporterLogo } from './SupporterLogo';

export const SponsorsSlide = ({ sponsors }: { sponsors: ISponsor[] }) => {
  const byTier = TIER_ORDER.flatMap((tier) => sponsors.filter((s) => s.tier === tier));
  const organizations = byTier.filter((s) => s.is_organization);
  const individuals = byTier.filter((s) => !s.is_organization);

  return (
    <>
      <SlideHeading>Our Sponsors</SlideHeading>
      {organizations.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-x-[8vw] gap-y-[5vh]">
          {organizations.map((s) => (
            <SupporterLogo key={s.name} name={s.name} image={s.image} avatarUrl={s.avatarUrl} />
          ))}
        </div>
      )}
      {individuals.length > 0 && (
        <ul className="flex max-w-[70vw] flex-wrap justify-center gap-x-[3vw] text-[2.4vw] font-medium leading-snug">
          {individuals.map((s) => (
            <li key={s.name} className="whitespace-nowrap">
              {s.name}
            </li>
          ))}
        </ul>
      )}
    </>
  );
};
