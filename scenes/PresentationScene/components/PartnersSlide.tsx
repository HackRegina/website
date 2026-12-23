import type { IOrganization } from '@/fetch/organizations';
import { SupporterLogo } from './SupporterLogo';

export const PartnersSlide = ({ partners }: { partners: IOrganization[] }) => (
  <>
    <h2 className="text-[4.8vw] leading-none">Our Partners</h2>
    <div className="flex flex-wrap items-center justify-center gap-x-[8vw] gap-y-[5vh]">
      {partners.map((partner) => (
        <SupporterLogo key={partner.name} name={partner.name} image={partner.image} />
      ))}
    </div>
  </>
);
