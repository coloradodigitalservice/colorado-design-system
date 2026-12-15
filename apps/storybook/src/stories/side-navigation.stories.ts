import type { Meta, StoryObj } from '@storybook/html-vite';
import examples from '@colorado-digital-service/colorado-design-system/examples/side-navigation.json';

// Renders the canonical fixture and styles from the component directory so the
// story cannot drift from the contract fixture (component-contract.md section 2).
import '../../../../packages/colorado-design-system/src/components/side-navigation/side-navigation.scss';
import fixtureHtml from '../../../../packages/colorado-design-system/src/components/side-navigation/side-navigation.fixture.html?raw';

const meta = {
  title: 'Components/Side Navigation',
  render: () => fixtureHtml,
} satisfies Meta;

export default meta;

type Story = StoryObj;

/** Every documented `cods-side-navigation` state, rendered from the canonical fixture. */
export const AllStates: Story = {};

function renderState(state: string): string {
  const example = examples.examples.find((entry) => entry.state === state);
  if (!example) throw new Error(`Missing canonical state: ${state}`);
  return example.html;
}

export const Default: Story = { render: () => renderState('default') };
export const LongContent: Story = { render: () => renderState('long-content') };
