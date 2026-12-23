import type { IOrganization } from '@/fetch/organizations';
import { SlideHeading } from './SlideHeading';
import { SupporterLogo } from './SupporterLogo';

export const PartnersSlide = ({ partners }: { partners: IOrganization[] }) => (
  <>
    <SlideHeading>Our Partners</SlideHeading>
    <div className="flex flex-wrap items-center justify-center gap-x-[8vw] gap-y-[5vh]">
      {partners.map((partner) => (
        <SupporterLogo key={partner.name} name={partner.name} image={partner.image} />
      ))}
    </div>
  </>
);
