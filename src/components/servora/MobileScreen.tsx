import type { ReactNode } from "react";

type MobileScreenProps = {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  mainClassName?: string;
};

export function MobileScreen({
  header,
  footer,
  children,
  className = "",
  mainClassName = "",
}: MobileScreenProps) {
  return (
    <div className={`flex h-full min-h-0 flex-col ${className}`}>
      {header ? <div className="shrink-0">{header}</div> : null}
      <main className={`flex-1 min-h-0 overflow-y-auto no-scrollbar overscroll-contain ${mainClassName}`}>
        {children}
      </main>
      {footer ? <div className="shrink-0">{footer}</div> : null}
    </div>
  );
}
