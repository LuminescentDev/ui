import type { PropsOf } from '@qwik.dev/core';
import { Slot, component$ } from '@qwik.dev/core';
import { Link } from '~/svg/Link';
import { getClassObject } from '../functions';

interface AnchorProps extends PropsOf<'div'> {
  id?: string;
}

export const Anchor = component$<AnchorProps>(({ id, ...props }) => (
  <div
    {...props}
    class={{
      'group flex scroll-mt-32 items-center gap-2': true,
      ...getClassObject(props.class),
    }}
  >
    <Slot />
    {id && (
      <a
        href={`#${id}`}
        aria-label={`Link to ${id}`}
        onClick$={async (_, link) => {
          try {
            await navigator.clipboard?.writeText(link.href);
          } catch {
            // The link still navigates when clipboard permission is denied.
          }
        }}
      >
        <Link
          class="opacity-10 transition-opacity duration-300 group-hover:opacity-100 group-hover:duration-75"
          size={20}
        />
      </a>
    )}
  </div>
));
