'use client';

import { Maximize } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useOrganizations } from '@/hooks/useOrganizations';
import {
  BlobBackdrop,
  ClosingSlide,
  HexagonBackdrop,
  PartnersSlide,
  SponsorsSlide,
  WelcomeSlide,
} from './components';

const SLIDE_DURATION_MS = 10_000;
const SPONSOR_REFRESH_MS = 30_000;

export const PresentationScene = ({
  wifiNetwork,
  wifiPassword,
}: {
  wifiNetwork?: string;
  wifiPassword?: string;
}) => {
  const screenRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const { partners, sponsors } = useOrganizations({ refetchInterval: SPONSOR_REFRESH_MS });
  const activeSponsors = sponsors.filter((s) => s.is_active);

  const slides = [
    {
      id: 'welcome',
      content: <WelcomeSlide wifiNetwork={wifiNetwork} wifiPassword={wifiPassword} />,
    },
    ...(activeSponsors.length > 0
      ? [{ id: 'sponsors', content: <SponsorsSlide sponsors={activeSponsors} /> }]
      : []),
    ...(partners.length > 0
      ? [{ id: 'partners', content: <PartnersSlide partners={partners} /> }]
      : []),
    { id: 'closing', content: <ClosingSlide /> },
  ];
  const slideCount = slides.length;
  const currentSlide = step % slideCount;

  // biome-ignore lint/correctness/useExhaustiveDependencies: each step restarts the countdown, so a manual change gets a full slide
  useEffect(() => {
    const timer = setTimeout(() => setStep((prev) => prev + 1), SLIDE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [step]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') setStep((prev) => prev + 1);
      if (event.key === 'ArrowLeft') setStep((prev) => prev + slideCount - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slideCount]);

  useScreenAwake();

  return (
    <section
      ref={screenRef}
      aria-label="Event presentation"
      className="fixed inset-0 z-[60] overflow-hidden bg-[hsl(214_54%_5%)] text-white [&:fullscreen]:cursor-none"
    >
      <BlobBackdrop />
      <HexagonBackdrop step={step} />
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          aria-hidden={index !== currentSlide}
          className={`absolute inset-0 flex flex-col items-center justify-center gap-[6vh] px-[8vw] text-center transition-opacity duration-1000 ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {slide.content}
        </div>
      ))}
      <Button
        variant="outline"
        size="icon"
        aria-label="Enter full screen"
        className="absolute right-4 top-4 text-gray-900 dark:text-gray-50 [:fullscreen_&]:hidden"
        onClick={() => screenRef.current?.requestFullscreen()}
      >
        <Maximize className="h-4 w-4" />
      </Button>
    </section>
  );
};

function useScreenAwake() {
  useEffect(() => {
    let isUnmounted = false;
    let wakeLock: WakeLockSentinel | undefined;
    // The browser drops the lock whenever the tab is hidden, so it is requested again on return.
    const keepAwake = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        wakeLock = await navigator.wakeLock?.request('screen');
        if (isUnmounted) await wakeLock?.release();
      } catch (error) {
        console.warn('The screen may sleep during the presentation:', error);
      }
    };
    keepAwake();
    document.addEventListener('visibilitychange', keepAwake);
    return () => {
      isUnmounted = true;
      document.removeEventListener('visibilitychange', keepAwake);
      wakeLock?.release();
    };
  }, []);
}
