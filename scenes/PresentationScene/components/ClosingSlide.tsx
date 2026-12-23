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
    <div className="flex gap-[3vw] [&>svg]:size-[3.6vw]">
      <Facebook />
      <Twitter />
      <Instagram />
      <Slack />
      <Github />
    </div>
    <div className="text-[2.6vw] leading-snug">
      <p>@HackRegina</p>
      <p>www.HackRegina.com</p>
    </div>
  </>
);
