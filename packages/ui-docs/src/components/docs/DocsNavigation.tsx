import {
  $,
  component$,
  type QRL,
  type Signal,
  useOnDocument,
  useOnWindow,
  useSignal,
} from '@qwik.dev/core';
import { useContent, useLocation } from '@qwik.dev/router';
import { DropdownButton, Label } from '@luminescent/ui-qwik';
import Book from 'lucide-icons-qwik/icons/Book';
import Home from 'lucide-icons-qwik/icons/Home';
import ChevronRight from 'lucide-icons-qwik/icons/ChevronRight';
import ChevronDown from 'lucide-icons-qwik/icons/ChevronDown';
import Search from 'lucide-icons-qwik/icons/Search';
import SettingsIcon from 'lucide-icons-qwik/icons/Settings';
import { Settings } from './Settings';
import { type DocsSection, type DocsLink, searchDocs } from './navigation';

interface LinksProps {
  links: DocsLink[];
  current: string;
  onNavigate$: QRL<() => void>;
  descriptions?: boolean;
}

const Links = component$(
  ({ links, current, onNavigate$, descriptions }: LinksProps) => (
    <div class="flex flex-col gap-1">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          aria-current={current === link.href ? 'location' : undefined}
          class={{
            'lum-btn lum-bg-transparent lum-btn-p-1 rounded-lum-1 min-w-0 flex-col items-start text-left text-sm wrap-break-word whitespace-normal': true,
            'text-lum-accent!': current === link.href,
          }}
          onClick$={onNavigate$}
        >
          <span class="flex w-full items-center justify-between gap-1">
            {link.title}
            {current === link.href && (
              <span class="bg-lum-accent h-2 w-2 shrink-0 rounded-full" />
            )}
          </span>
          {descriptions && link.description && (
            <span class="text-lum-text-secondary text-xs">
              {link.description}
            </span>
          )}
        </a>
      ))}
    </div>
  )
);

const Section = component$(
  ({ title, ...props }: LinksProps & { title: string }) => {
    const expanded = useSignal(true);
    return (
      <div>
        <DropdownButton
          opened={expanded.value}
          class="lum-bg-transparent w-full text-left whitespace-normal"
          onClick$={() => {
            expanded.value = !expanded.value;
          }}
        >
          {title}
        </DropdownButton>
        {expanded.value && (
          <div class="ml-1 border-l border-gray-200/20 pl-3">
            <Links {...props} />
          </div>
        )}
      </div>
    );
  }
);

type Panel = 'menu' | 'sections' | 'siblings' | 'settings';

const PanelButton = component$(
  ({
    name,
    label,
    panel,
  }: {
    name: Panel;
    label: string;
    panel: Signal<Panel | undefined>;
  }) => {
    const expanded = panel.value === name;
    const dropdown = name === 'sections' || name === 'siblings';
    return (
      <button
        type="button"
        id={`docs-toggle-${name}`}
        aria-label={label}
        aria-expanded={expanded}
        aria-controls={
          dropdown
            ? expanded
              ? 'docs-choices'
              : undefined
            : name === 'menu'
              ? 'docs-sidebar'
              : 'docs-settings'
        }
        class={{
          'lum-btn lum-bg-transparent rounded-lum-1 shrink-0': true,
          'p-1': dropdown,
          'p-2 lg:hidden': name === 'menu',
          'p-2 xl:hidden': name === 'settings',
        }}
        onClick$={() => {
          panel.value = panel.value === name ? undefined : name;
        }}
      >
        {name === 'menu' ? (
          <Book size={19} />
        ) : name === 'settings' ? (
          <SettingsIcon size={19} />
        ) : (
          <ChevronDown size={16} class={expanded ? 'rotate-180' : ''} />
        )}
      </button>
    );
  }
);

export const DocsNavigation = component$(
  ({ sections }: { sections: DocsSection[] }) => {
    const { url } = useLocation();
    const { headings } = useContent();
    const markdown = url.pathname.startsWith('/docs/markdown');
    const outline = headings?.filter(({ level }) => level <= 3) ?? [];
    const panel = useSignal<Panel>();
    const query = useSignal('');
    const anchor = useSignal(url.hash);
    const current = markdown ? '/docs/markdown/' : '/docs/' + anchor.value;
    const section = sections.find(({ links }) =>
      links.some(({ href }) => href === current)
    );
    const page = section?.links.find(({ href }) => href === current);
    const close = $(() => {
      panel.value = undefined;
      query.value = '';
    });

    const ids = markdown
      ? outline.map(({ id }) => id)
      : sections.flatMap(({ links }) =>
          links
            .filter(({ href }) => href.includes('#'))
            .map(({ href }) => href.split('#')[1])
        );
    useOnDocument(
      'scroll',
      $(() => {
        let active = '';
        for (let i = ids.length - 1; i >= 0; i--) {
          const element = document.getElementById(ids[i]);
          if (element && element.getBoundingClientRect().top <= 184) {
            active = '#' + ids[i];
            break;
          }
        }
        anchor.value = active;
      })
    );
    useOnDocument(
      'keydown',
      $((event) => {
        if (event.key === 'Escape' && !event.defaultPrevented && panel.value) {
          document.getElementById('docs-toggle-' + panel.value)?.focus();
          panel.value = undefined;
        }
      })
    );
    useOnDocument(
      'pointerdown',
      $((event) => {
        if (
          panel.value &&
          event.target instanceof Element &&
          !event.target.closest('#docs-navigation')
        )
          panel.value = undefined;
      })
    );
    useOnWindow(
      'resize',
      $(() => {
        if (
          (panel.value === 'menu' && window.innerWidth >= 1024) ||
          (panel.value === 'settings' && window.innerWidth >= 1280)
        )
          panel.value = undefined;
      })
    );
    const results = query.value.trim()
      ? searchDocs(sections, query.value)
      : undefined;
    return (
      <div id="docs-navigation">
        <nav
          onFocusOut$={(event) => {
            if (
              (panel.value === 'sections' || panel.value === 'siblings') &&
              event.relatedTarget instanceof Node &&
              !(
                event.target instanceof Element &&
                event.target.closest('nav')?.contains(event.relatedTarget)
              )
            )
              panel.value = undefined;
          }}
          aria-label="Breadcrumb"
          class="lum-card lum-grad-bg-gray-900/50 lum-btn-p-2 fixed top-24 left-4 z-50 w-fit max-w-[calc(100vw-2rem)] flex-row items-center gap-1 p-2 text-sm backdrop-blur-lg lg:left-[calc(100%/6+4rem)] lg:max-w-[calc(100%-100%/6-5rem)] xl:max-w-[calc(100%-100%/6-24rem)]"
        >
          <PanelButton
            name="menu"
            label="Toggle documentation menu"
            panel={panel}
          />
          <a
            href="/docs/"
            aria-label="Documentation home"
            class={{
              'lum-btn rounded-lum-1 shrink-0 p-2': true,
              'lum-bg-transparent': !!page,
              'lum-grad-bg-lum-accent/30': !page,
            }}
            onClick$={close}
          >
            <Home size={19} />
          </a>
          <PanelButton
            name="sections"
            label="Browse documentation sections"
            panel={panel}
          />
          {page && (
            <>
              <ChevronRight size={16} class="shrink-0 text-gray-400" />
              <a
                class="lum-btn lum-grad-bg-lum-accent/30 rounded-lum-1 min-w-0 text-sm"
                href={page.href}
                aria-current="location"
                onClick$={close}
              >
                <span class="truncate">{page.title}</span>
              </a>
              <PanelButton
                name="siblings"
                label={`Navigate ${page.title}`}
                panel={panel}
              />
            </>
          )}
          {!markdown && (
            <PanelButton
              name="settings"
              label="Toggle theme settings"
              panel={panel}
            />
          )}
          {(panel.value === 'sections' ||
            (panel.value === 'siblings' && section)) && (
            <div
              id="docs-choices"
              class="lum-card lum-grad-bg-gray-900 absolute top-full left-0 mt-2 max-h-[min(24rem,60dvh)] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain p-2 shadow-xl"
              aria-labelledby={`docs-toggle-${panel.value}`}
            >
              {panel.value === 'sections'
                ? sections.map(({ title, links }) => (
                    <Section
                      key={title}
                      title={title}
                      links={links}
                      current={current}
                      onNavigate$={close}
                    />
                  ))
                : section && (
                    <Links
                      links={section.links}
                      current={current}
                      onNavigate$={close}
                    />
                  )}
            </div>
          )}
        </nav>
        <aside
          id="docs-sidebar"
          aria-label="Documentation"
          class={{
            'lum-card lum-grad-bg-gray-900/50 fixed top-40 left-4 z-40 max-h-[calc(100dvh-14rem)] w-72 max-w-[calc(100vw-2rem)] gap-4 overflow-y-auto overscroll-contain p-4 backdrop-blur-lg sm:max-h-[calc(100dvh-11rem)] lg:inset-y-24 lg:left-12 lg:flex lg:max-h-none lg:w-1/6 lg:px-3 xl:px-5': true,
            hidden: panel.value !== 'menu',
          }}
        >
          <div class="hidden items-center gap-2 border-b border-gray-700 pb-3 lg:flex">
            <Book size={20} class="shrink-0" />
            <h5 class="font-bold">Documentation</h5>
          </div>
          <Label
            for="docs-search"
            class="sr-only"
            label="Search documentation"
            outerProps={{ class: 'relative' }}
          >
            <Search
              size={18}
              class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
            />
            <input
              id="docs-search"
              type="search"
              class="lum-input lum-btn-p-1 w-full min-w-0 pl-9!"
              placeholder="Search docs..."
              bind:value={query}
              aria-controls="docs-search-results"
            />
          </Label>
          <div id="docs-search-results">
            {results ? (
              <>
                <p role="status" class="text-lum-text-secondary text-sm">
                  {results.length
                    ? `${results.length} results`
                    : 'No matches. Try another search.'}
                </p>
                <Links
                  links={results}
                  current={current}
                  onNavigate$={close}
                  descriptions
                />
              </>
            ) : (
              sections.map(({ title, links }, index) =>
                index === 0 ? (
                  <Links
                    key={title}
                    links={links}
                    current={current}
                    onNavigate$={close}
                  />
                ) : (
                  <Section
                    key={title}
                    title={title}
                    links={links}
                    current={current}
                    onNavigate$={close}
                  />
                )
              )
            )}
          </div>
          <div class="flex flex-wrap gap-1 border-t border-gray-700 pt-3">
            <a class="lum-btn lum-bg-blue/20 lum-btn-p-1 text-xs" href="/ai">
              AI Docs
            </a>
            <a
              class="lum-btn lum-bg-transparent lum-btn-p-1 text-xs"
              href="/llms.txt"
              target="_blank"
              rel="noopener"
            >
              /llms.txt
            </a>
          </div>
        </aside>
        {markdown ? (
          <aside
            aria-label="On this page"
            class="lum-card lum-grad-bg-gray-900/50 fixed inset-y-24 right-12 z-40 hidden w-1/6 gap-2 overflow-y-auto p-4 backdrop-blur-lg xl:flex"
          >
            <h6 class="border-b border-gray-700 pb-3 font-bold">
              On this page
            </h6>
            {outline.map(({ id, text, level }) => (
              <a
                key={id}
                href={'#' + id}
                aria-current={
                  anchor.value === '#' + id ? 'location' : undefined
                }
                class={{
                  'lum-btn lum-bg-transparent lum-btn-p-1 justify-start text-left wrap-break-word whitespace-normal': true,
                  'text-lum-accent!': anchor.value === '#' + id,
                  'font-bold': level === 1,
                  'text-sm': level > 1,
                }}
              >
                {text}
              </a>
            ))}
          </aside>
        ) : (
          <aside
            id="docs-settings"
            aria-label="Theme settings"
            class={{
              'lum-card lum-grad-bg-gray-900/50 fixed top-40 left-4 z-40 max-h-[calc(100dvh-14rem)] w-72 max-w-[calc(100vw-2rem)] gap-3 overflow-y-auto overscroll-contain p-4 wrap-break-word backdrop-blur-lg sm:max-h-[calc(100dvh-11rem)] lg:right-12 lg:left-auto xl:inset-y-24 xl:flex xl:max-h-none [&_input]:min-w-0': true,
              hidden: panel.value !== 'settings',
            }}
          >
            <h2 class="border-b border-gray-700 pb-3 font-bold">Settings</h2>
            <Settings />
          </aside>
        )}
      </div>
    );
  }
);
