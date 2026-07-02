import type { ReactNode } from "react";

export function MobileFrame({ children }: { children: ReactNode }) {
  return (
    <div className="h-dvh w-full overflow-hidden flex items-center justify-center p-0 sm:p-4">
      <div className="w-full h-full sm:w-[390px] sm:max-w-[390px] sm:h-[min(820px,calc(100dvh-2rem))] sm:max-h-[calc(100dvh-2rem)] bg-background sm:rounded-[36px] sm:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)] overflow-hidden relative sm:border sm:border-border/60 flex flex-col">
        {children}
      </div>
    </div>
  );
}
