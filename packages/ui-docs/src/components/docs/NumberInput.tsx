import { component$, useStore } from '@qwik.dev/core';
import {
  Anchor,
  Label,
  NumberInput as NumberInputEl,
  Toggle,
} from '@luminescent/ui-qwik';

export const NumberInput = component$(({ id }: { id: string }) => {
  const store = useStore({ input: true, count: 0 });
  return (
    <div class="lum-card">
      <Anchor id={id}>
        <h2
          id={id}
          class="text-xl font-bold whitespace-nowrap text-white sm:text-2xl"
        >
          NumberInput
        </h2>
      </Anchor>
      <Toggle
        id="numberinput-input"
        checked={store.input}
        onChange$={(e, element) => (store.input = element.checked)}
      >
        input
      </Toggle>
      <div>
        <Label for="number-field" label="Number Input">
          {!store.input && <output id="number-field">{store.count}</output>}
          <NumberInputEl
            id="number-field"
            input={store.input}
            value={store.count}
            onInput$={(_, el) => (store.count = Number(el.value))}
            onIncrement$={() => store.count++}
            onDecrement$={() => store.count--}
          />
        </Label>
      </div>
      <textarea
        class="lum-input h-32"
        value={`
<Label for="number-field" label="Number Input">${store.input ? '' : '\n  <output id="number-field">{count.value}</output>'}
  <NumberInput${store.input ? ' input id="number-field"' : ''}
    value={count.value}${store.input ? '\n    onInput$={(_, el) => (count.value = Number(el.value))}' : ''}
    onIncrement$={() => count.value++}
    onDecrement$={() => count.value--}
  />
</Label>`}
      />
    </div>
  );
});
