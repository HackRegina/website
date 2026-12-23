import Image from 'next/image';
import { Facebook, Github, Instagram, Slack, Twitter } from '@/components/icons/BrandIcons';

export const ClosingSlide = () => (
  <>
    <Image
      src="/images/hackregina-white.png"
      alt="HackRegina"
      width={850}
      height={175}
      className="h-auto w-[50vw]"
    />
    <div className="flex gap-[3vw] text-primary-300 [&>svg]:size-[3.6vw]">
      <Facebook />
      <Twitter />
      <Instagram />
      <Slack />
      <Github />
    </div>
    <div className="flex flex-col items-center gap-[3vh] text-[2.6vw] leading-snug">
      <p>@HackRegina</p>
      <p className="rounded-full bg-primary-700 px-[3vw] py-[1vw] font-semibold">
        www.HackRegina.com
      </p>
    </div>
  </>
);
