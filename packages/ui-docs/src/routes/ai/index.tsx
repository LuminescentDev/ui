import { component$, useSignal, useTask$ } from '@qwik.dev/core';
import type { DocumentHead } from '@qwik.dev/router';
import { componentDocs } from '~/components/docs/docsData';
import { Anchor, ButtonContainer } from '@luminescent/ui-qwik';
import { copyDocumentation } from './copy';

const CopyDocsButton = component$(() => {
  const status = useSignal<'idle' | 'pending' | 'copied' | 'failed'>('idle');

  useTask$(({ track, cleanup }) => {
    if (track(() => status.value) !== 'copied') return;
    const timer = setTimeout(() => {
      status.value = 'idle';
    }, 2000);
    cleanup(() => clearTimeout(timer));
  });

  return (
    <button
      type="button"
      aria-live="polite"
      disabled={status.value === 'pending' || status.value === 'copied'}
      class={{
        'lum-btn p-2 transition-colors duration-200': true,
        'lum-bg-green! text-white': status.value === 'copied',
        'lum-bg-blue': status.value !== 'copied',
      }}
      onClick$={async () => {
        if (status.value === 'pending' || status.value === 'copied') return;
        status.value = 'pending';
        status.value = (await copyDocumentation()) ? 'copied' : 'failed';
      }}
    >
      {status.value === 'idle' && 'Copy All AI Docs (Markdown)'}
      {status.value === 'pending' && 'Copying…'}
      {status.value === 'copied' && '✓ Copied to Clipboard!'}
      {status.value === 'failed' && 'Copy failed. Try again'}
    </button>
  );
});

import { createDocSearch } from './search';

const searchDocs = createDocSearch(componentDocs);

export default component$(() => {
  const search = useSignal('');

  const field = useSignal<HTMLInputElement>();
  const filteredDocs = searchDocs(search.value);

  return (
    <div class="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-24">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-4xl font-bold">Luminescent UI AI Documentation</h1>
          <p class="text-lum-text-secondary mt-1">
            Machine-readable, AI-optimized documentation for LLM coding
            assistants.
          </p>
        </div>
        <ButtonContainer class="flex-none">
          <CopyDocsButton />
          <a
            href="/llms.txt"
            target="_blank"
            class="lum-btn lum-bg-transparent p-2 text-center"
          >
            View /llms.txt
          </a>
        </ButtonContainer>
      </div>

      <div class="lum-card p-4" role="search">
        <label for="docs-search" class="font-semibold">
          Search the component reference
        </label>
        <div class="flex items-center gap-2">
          <input
            ref={field}
            id="docs-search"
            type="search"
            aria-controls="docs-results"
            class="lum-input min-w-0 flex-1"
            placeholder="Search components, props, slots and examples"
            value={search.value}
            onInput$={(_, el) => (search.value = el.value)}
          />
          {search.value && (
            <button
              type="button"
              class="lum-btn lum-bg-transparent"
              onClick$={() => {
                search.value = '';
                field.value?.focus();
              }}
            >
              Clear search
            </button>
          )}
        </div>
        <p role="status" class="text-lum-text-secondary text-sm">
          {filteredDocs.length
            ? `${filteredDocs.length} of ${componentDocs.length} components`
            : 'No matches. Try a component name, a prop or fewer words.'}
        </p>
      </div>

      <div id="docs-results" class="flex flex-col gap-6">
        {filteredDocs.map((doc) => (
          <div key={doc.id} class="lum-card p-6">
            <Anchor id={doc.id}>
              <h2 id={doc.id} class="text-2xl font-bold text-white">
                {doc.name}
              </h2>
              <p class="text-lum-text-secondary text-sm">{doc.description}</p>
            </Anchor>

            {doc.props && doc.props.length > 0 && (
              <div class="mt-4">
                <h3 class="mb-2 text-sm font-semibold text-white">Props</h3>
                <div class="overflow-x-auto">
                  <table class="w-full text-left text-xs">
                    <thead>
                      <tr class="border-b border-gray-700 text-gray-400">
                        <th class="py-1">Prop</th>
                        <th class="py-1">Type</th>
                        <th class="py-1">Default</th>
                        <th class="py-1">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {doc.props.map((p) => (
                        <tr key={p.name} class="border-b border-gray-800">
                          <td class="py-1 font-mono text-cyan-400">{p.name}</td>
                          <td class="py-1 font-mono text-amber-300">
                            {p.type}
                          </td>
                          <td class="py-1 font-mono text-gray-400">
                            {p.default ?? '-'}
                          </td>
                          <td class="py-1 text-gray-300">{p.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {doc.slots && doc.slots.length > 0 && (
              <div class="mt-4">
                <h3 class="mb-2 text-sm font-semibold text-white">Slots</h3>
                <div class="overflow-x-auto">
                  <table class="w-full text-left text-xs">
                    <thead>
                      <tr class="border-b border-gray-700 text-gray-400">
                        <th class="py-1">Slot Name</th>
                        <th class="py-1">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {doc.slots.map((s) => (
                        <tr key={s.name} class="border-b border-gray-800">
                          <td class="py-1 font-mono text-purple-400">
                            {s.name}
                          </td>
                          <td class="py-1 text-gray-300">{s.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {(['Qwik', 'React'] as const).map((framework) => (
              <div key={framework} class="mt-4">
                <h3 class="mb-1 text-sm font-semibold text-white">
                  {framework} Usage Example
                </h3>
                <textarea
                  aria-label={`${doc.name} ${framework} example`}
                  class="lum-input h-56 w-full font-mono text-xs"
                  value={framework === 'Qwik' ? doc.qwikCode : doc.reactCode}
                  readOnly
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
});

export const head: DocumentHead = {
  title: 'AI Documentation - Luminescent UI',
  meta: [
    {
      name: 'description',
      content: 'Machine-readable AI documentation for Luminescent UI',
    },
  ],
};
