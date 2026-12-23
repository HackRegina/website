import Image from 'next/image';
import type { IOrganizationImage } from '@/fetch/organizations';

export const SupporterLogo = ({
  name,
  image,
  avatarUrl,
}: {
  name: string;
  image: IOrganizationImage | null;
  avatarUrl?: string | null;
}) => {
  if (image) {
    return (
      <Image
        src={image.dark ?? image.light}
        alt={name}
        width={1080}
        height={432}
        className="h-[7vw] w-auto max-w-[32vw] object-contain"
      />
    );
  }
  return (
    <div className="flex items-center gap-[1.5vw] text-[2.6vw] font-semibold">
      {avatarUrl && (
        <Image
          src={avatarUrl}
          alt=""
          width={256}
          height={256}
          className="size-[7vw] rounded-full object-cover"
        />
      )}
      <span>{name}</span>
    </div>
  );
};
