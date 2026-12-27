import type React from 'react';
import { getClasses } from '../functions';

export interface SidebarProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  'title'
> {
  floating?: boolean;
  position?: 'left' | 'right';
  title?: React.ReactNode;
  children?: React.ReactNode;
}

export function Sidebar({
  position = 'left',
  floating = false,
  title,
  className,
  children,
  ...props
}: SidebarProps) {
  return (
    <aside
      {...props}
      className={getClasses({
        'lum-card sticky z-40 hidden overflow-y-auto px-6 pt-20 pb-0 lg:flex': true,
        'top-0 h-dvh rounded-none border-0': !floating,
        'left-0 border-r': !floating && position === 'left',
        'right-0 border-l': !floating && position === 'right',
        'rounded-lum top-2 m-2 h-[calc(100dvh-1rem)] border': floating,
        'left-2': floating && position === 'left',
        'right-2': floating && position === 'right',
        [className ?? '']: !!className,
      })}
    >
      <nav className="relative min-h-full">
        {title && (
          <div className="border-lum-border/10 flex items-center gap-3 border-b px-2 pb-3">
            <div className="flex-1">{title}</div>
          </div>
        )}
        <div className="mx-4 my-4 flex flex-col gap-3 lg:mx-0">{children}</div>
      </nav>
    </aside>
  );
}
