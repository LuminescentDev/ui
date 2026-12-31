import type React from 'react';
import { useState, useEffect, useId, useRef } from 'react';
import {
  dismissOnEscape,
  focusListbox,
  hoverTrigger,
  watchDropdown,
} from '../../../../ui/src/dropdown.mjs';
import { DropdownButton } from './DropdownButton';
import type { DropdownButtonProps } from './DropdownButton';
import { getClasses } from '../functions';

export interface DropdownProps extends DropdownButtonProps {
  panelProps?: React.HTMLAttributes<HTMLDivElement>;
  noblur?: boolean;
  nocloseonclick?: boolean;
  hover?: boolean;
  align?: 'left' | 'right' | 'center';
  top?: boolean;
  outerProps?: React.HTMLAttributes<HTMLDivElement>;
  dropdown?: React.ReactNode;
  outerContent?: React.ReactNode;
}

export function Dropdown({
  className,
  panelProps,
  noblur,
  nocloseonclick,
  hover,
  align,
  top,
  outerProps,
  dropdown,
  outerContent,
  children,
  ...props
}: DropdownProps) {
  const [opened, setOpened] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const generatedId = useId();
  const panelId = panelProps?.id ?? generatedId;
  const listbox = panelProps?.role === 'listbox';

  useEffect(() => {
    if (!opened) return;
    if (props.disabled) {
      setOpened(false);
      return;
    }
    const trigger = triggerRef.current;
    if (!trigger) return;
    return watchDropdown(
      trigger,
      nocloseonclick ? undefined : () => setOpened(false)
    );
  }, [opened, nocloseonclick, props.disabled]);

  return (
    <div
      {...outerProps}
      data-lum-dropdown=""
      onKeyDown={(e) => {
        outerProps?.onKeyDown?.(e);
        if (opened)
          dismissOnEscape(e.nativeEvent, triggerRef.current, () =>
            setOpened(false)
          );
      }}
      className={getClasses({
        'relative touch-manipulation': true,
        group: hover && !props.disabled,
        [outerProps?.className ?? '']: !!outerProps?.className,
      })}
    >
      {outerContent}
      <DropdownButton
        aria-haspopup={listbox ? 'listbox' : 'true'}
        {...props}
        aria-controls={panelId}
        id={props.id ? `${props.id}-dropdown` : undefined}
        opened={opened}
        hover={hover}
        className={getClasses({
          'w-full': true,
          [className ?? '']: !!className,
        })}
        onClick={(event) => {
          props.onClick?.(event);
          if (event.defaultPrevented || props.disabled) return;
          const keyboard =
            !panelProps?.inert &&
            event.detail === 0 &&
            event.currentTarget.matches(':focus');
          if (hover && !keyboard) return;
          triggerRef.current = event.currentTarget;
          if (listbox && keyboard) {
            setOpened(true);
            focusListbox(event.currentTarget);
          } else setOpened((isOpen) => !isOpen);
        }}
      >
        {dropdown ?? children}
      </DropdownButton>
      {hover && (
        <div
          className={getClasses({
            'absolute h-2 w-full': true,
            'bottom-full': top,
          })}
        />
      )}
      <div
        {...panelProps}
        id={panelId}
        onFocus={(event) => {
          panelProps?.onFocus?.(event);
          if (!hover || opened) return;
          const button = hoverTrigger(event.currentTarget);
          if (!button) return;
          triggerRef.current = button;
          setOpened(true);
        }}
        inert={panelProps?.inert || props.disabled || (!hover && !opened)}
        className={getClasses({
          'lum-bg-lum-input-bg absolute z-1000': true,
          'lum-scroll rounded-lum flex max-h-72 flex-col gap-1 overflow-auto border p-1 ease-out select-none transform-gpu motion-safe:transition-all': true,
          'focus-within:pointer-events-auto focus-within:scale-100 focus-within:opacity-100 focus-within:duration-75':
            hover,
          'backdrop-blur-lg': !noblur,
          'left-0': align === 'left',
          'right-0': align === 'right',
          'left-1/2 -translate-x-1/2': align === 'center',
          'bottom-full mb-2': top,
          'mt-2': !top,
          'pointer-events-none scale-95 opacity-0': !opened,
          'duration-300 group-hover:pointer-events-auto group-hover:scale-100 group-hover:opacity-100 group-hover:duration-75':
            hover,
          [panelProps?.className ?? '']: !!panelProps?.className,
        })}
      >
        {children}
      </div>
    </div>
  );
}
