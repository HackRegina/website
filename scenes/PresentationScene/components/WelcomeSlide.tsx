import Image from 'next/image';

export const WelcomeSlide = ({
  wifiNetwork,
  wifiPassword,
}: {
  wifiNetwork?: string;
  wifiPassword?: string;
}) => (
  <>
    <Image
      src="/images/hackregina-white.png"
      alt="HackRegina"
      width={850}
      height={175}
      priority
      className="h-auto w-[50vw]"
    />
    {wifiNetwork && (
      <div className="text-[2.6vw] leading-snug">
        <p className="font-semibold text-primary-300">Wifi</p>
        <p>{wifiPassword ? `${wifiNetwork} / ${wifiPassword}` : wifiNetwork}</p>
      </div>
    )}
  </>
);
