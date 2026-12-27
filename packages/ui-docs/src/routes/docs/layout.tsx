import { component$, Slot } from '@qwik.dev/core';
import { routeLoader$, useLocation } from '@qwik.dev/router';
import { componentDocs } from '~/components/docs/docsData';
import { docsSections } from '~/components/docs/navigation';
import { DocsNavigation } from '~/components/docs/DocsNavigation';

// Keep example source and prop tables out of the navigation payload.
export const useDocsSections = routeLoader$(() => docsSections(componentDocs));

export default component$(() => {
  const sections = useDocsSections();
  const { url } = useLocation();
  const markdown = url.pathname.startsWith('/docs/markdown');

  return (
    <div
      class={{
        'min-h-dvh pt-20 lg:pl-[calc(100%/6+3rem)]': true,
        'xl:pr-[calc(100%/6+3rem)]': markdown,
        'xl:pr-84': !markdown,
      }}
    >
      <DocsNavigation key={url.pathname} sections={sections.value} />
      <main class="mx-auto w-full max-w-4xl min-w-0 px-4 pt-24 pb-24 sm:px-6">
        <article
          class={{
            'min-w-0 wrap-break-word [&_h1]:scroll-mt-44! [&_h2]:scroll-mt-44! [&_h3]:scroll-mt-44! [&_pre]:max-w-full [&_pre]:overflow-x-auto': true,
            markdown: markdown,
          }}
        >
          <h1 class="mb-6 border-b border-gray-700 pb-4 text-center text-3xl font-bold sm:text-4xl">
            {markdown
              ? 'Markdown Documentation'
              : 'Luminescent UI Documentation'}
          </h1>
          <Slot />
        </article>
      </main>
    </div>
  );
});
