'use client';
import Image from 'next/image';
import portrait from '@/public/images/portrait.webp';
import tessa from '@/public/images/tessa.webp';
import homelab from '@/public/images/homelab.webp';

export const AboutContent = () => {
  return (
    <div className="flex items-center justify-end w-full">
      <Image
        src={portrait}
        alt="Alexander Rosta portrait"
        width={500}
        height={500}
        className="object-right rounded-lg"
        priority
      />
    </div>
  );
};

export const KubernetesContent = () => {
  return (
    <div className="flex items-center justify-end w-full">
      <Image
        src={tessa}
        alt="Tessa the cat"
        width={500}
        height={500}
        className="object-right rounded-lg"
      />
    </div>
  );
};

export const HomeLabContent = () => {
  return (
    <div className="flex items-center justify-end w-full">
      <Image
        src={homelab}
        alt="Homelab server setup"
        width={500}
        height={500}
        className="object-right rounded-lg"
      />
    </div>
  );
};
