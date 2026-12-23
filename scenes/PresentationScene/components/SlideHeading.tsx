export const SlideHeading = ({ children }: { children: string }) => (
  <h2 className="relative isolate text-[5vw] font-semibold leading-tight">
    {children}
    <span className="absolute bottom-[0.4vw] left-0 -z-10 h-[30%] w-full bg-primary-700" />
  </h2>
);
