import { MenuIcon } from 'lucide-react';
import { getClasses } from '../functions';
import type React from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { ButtonContainer } from './ButtonContainer';

export interface NavProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  'bind:checked' | 'type' | 'children'
> {
  fixed?: boolean;
  floating?: boolean;
  noblur?: boolean;
  nohamburger?: boolean;
  nodismiss?: boolean;
  start?: React.ReactNode;
  center?: React.ReactNode;
  end?: React.ReactNode;
  hamburger?: React.ReactNode;
  mobile?: React.ReactNode;
  colorClass?: string;
  innerProps?: React.HTMLAttributes<HTMLDivElement>;
  panelProps?: React.HTMLAttributes<HTMLDivElement>;
  mobileNavProps?: React.HTMLAttributes<HTMLDivElement>;
}

export function Nav({
  fixed,
  floating,
  noblur,
  nohamburger,
  nodismiss,
  colorClass = 'lum-bg-lum-card-bg',
  start,
  center,
  end,
  hamburger,
  mobile,
  innerProps,
  panelProps,
  mobileNavProps,
  ...props
}: NavProps) {
  const [menu, setMenu] = useState(false);

  const trigger = useRef<HTMLButtonElement>(null);
  const generatedId = useId();
  const panelId = panelProps?.id ?? generatedId;

  useEffect(() => {
    if (!menu) return;
    if (nohamburger) {
      setMenu(false);
      return;
    }
    const doc = trigger.current?.ownerDocument;
    if (nodismiss || !doc) return;
    const onClick = (event: MouseEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest('.nav-ignore-dismiss')
      )
        return;
      setMenu(false);
    };
    doc.addEventListener('click', onClick);
    return () => doc.removeEventListener('click', onClick);
  }, [menu, nohamburger, nodismiss]);

  return (
    <nav
      {...props}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (menu && event.key === 'Escape' && !event.defaultPrevented) {
          setMenu(false);
          trigger.current?.focus();
        }
      }}
      className={getClasses({
        'top-0 left-0 z-50 flex flex-col': true,
        'w-full': !floating,
        'mx-2 w-[calc(100%-(--spacing(4)))]': floating,
        fixed: fixed,
        absolute: !fixed,
        [props.className ?? '']: true,
      })}
    >
      {!nohamburger && (
        <div
          {...panelProps}
          id={panelId}
          inert={panelProps?.inert || !menu}
          className={getClasses({
            [panelProps?.className ?? '']: !!panelProps?.className,
            'absolute top-full lum-card motion-safe:transition-all sm:hidden max-w-7xl gap-2 px-2 py-4': true,
            'w-[calc(100%-(--spacing(8)))] mx-4': floating,
            'w-[calc(100%-(--spacing(4)))] mx-2': !floating,
            'mt-2': menu,
            'pointer-events-none opacity-0 -mt-2 scale-95': !menu,
            'backdrop-blur-lg': !noblur,
            [colorClass]: true,
          })}
        >
          {hamburger}
        </div>
      )}
      {mobile && (
        <ButtonContainer
          {...mobileNavProps}
          className={getClasses({
            'fixed right-0 bottom-0 left-0 z-50 mx-2 mb-1 flex backdrop-blur-lg sm:hidden': true,
            [colorClass]: true,
            [mobileNavProps?.className ?? '']: !!mobileNavProps?.className,
          })}
          style={
            {
              '--lum-border-radius': '1.5rem',
              '--lum-btn-p-x': '2.5',
              ...mobileNavProps?.style,
            } as React.CSSProperties
          }
        >
          {mobile}
        </ButtonContainer>
      )}
      <div
        {...innerProps}
        style={
          {
            ...(!floating ? { '--lum-depth': 0 } : {}),
            ...innerProps?.style,
          } as React.CSSProperties
        }
        className={getClasses({
          [innerProps?.className ?? '']: !!innerProps?.className,
          [colorClass]: !floating,
          'border-x-0! border-t-0!': !floating,
          'backdrop-blur-lg': !noblur && !floating,
          'relative mx-2 mt-2': floating,
        })}
      >
        <div
          className={getClasses({
            'mx-auto flex w-full max-w-7xl justify-evenly px-2': true,
            [colorClass]: floating,
            'rounded-lum border': floating,
            'backdrop-blur-lg': !noblur && floating,
          })}
        >
          {start && (
            <div className="flex flex-1 items-center justify-start gap-2 py-2">
              {start}
            </div>
          )}
          {center && (
            <div className="flex flex-1 items-center justify-center gap-2 py-2">
              {center}
            </div>
          )}
          {end && (
            <div className="flex flex-1 items-center justify-end gap-2 py-2">
              {end}
            </div>
          )}
          {!nohamburger && (
            <button
              ref={trigger}
              type="button"
              aria-controls={panelId}
              name="Navigation Menu"
              title="Navigation Menu"
              aria-expanded={menu}
              className="lum-btn lum-bg-transparent rounded-lum-2 nav-ignore-dismiss p-2 sm:hidden"
              onClick={() => setMenu((open) => !open)}
            >
              <MenuIcon size={24} />
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
