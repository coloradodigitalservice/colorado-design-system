import type { Meta, StoryObj } from '@storybook/html-vite';
import examples from '@colorado-digital-service/colorado-design-system/examples/accordion.json';
import metadata from '@colorado-digital-service/colorado-design-system/metadata/accordion.json';
import fixture from '@colorado-digital-service/colorado-design-system/fixtures/accordion.html?raw';
import {
  initAllAccordions,
  setAccordionExpanded,
} from '@colorado-digital-service/colorado-design-system';

const meta = {
  title: 'Components/Accordion',
  render: () => fixture,
  play: ({ canvasElement }) => {
    initAllAccordions(canvasElement);
  },
  parameters: { componentMetadata: metadata, controls: { disable: true } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function state(name: string): string {
  const example = examples.examples.find((example) => example.state === name);
  if (!example) throw new Error(`Missing canonical state: ${name}`);
  return example.html;
}

export const AllStates: Story = {};
export const Default: Story = { render: () => state('default') };
export const Mixed: Story = { render: () => state('mixed') };
export const Borderless: Story = { render: () => state('borderless') };
export const White: Story = { render: () => state('white') };
export const Multiple: Story = { render: () => state('multiple') };
export const Disabled: Story = { render: () => state('disabled') };
export const LongContent: Story = { render: () => state('long-content') };
export const Spanish: Story = { render: () => state('localization') };
export const RightToLeft: Story = { render: () => state('rtl') };
export const FocusVisible: Story = {
  render: () => state('focus-visible'),
  play: ({ canvasElement }) => {
    initAllAccordions(canvasElement);
    canvasElement
      .querySelector<HTMLButtonElement>('[data-cods-accordion-trigger]')!
      .focus();
  },
};
export const WithoutJavaScript: Story = { play: () => {} };

export const Expanded: Story = { render: () => state('expanded') };
export const Collapsed: Story = {
  render: () => state('collapsed'),
  play: ({ canvasElement }) => {
    initAllAccordions(canvasElement);
    const root = canvasElement.querySelector<HTMLElement>(
      '[data-cods-accordion]',
    )!;
    setAccordionExpanded(
      root,
      root
        .querySelector<HTMLButtonElement>('button')!
        .getAttribute('aria-controls')!,
      false,
    );
  },
};
