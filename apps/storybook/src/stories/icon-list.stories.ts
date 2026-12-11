import type { Meta, StoryObj } from '@storybook/html-vite';
import fixture from '@colorado-digital-service/colorado-design-system/fixtures/icon-list.html?raw';
import metadata from '@colorado-digital-service/colorado-design-system/metadata/icon-list.json';
import examples from '@colorado-digital-service/colorado-design-system/examples/icon-list.json';
import spriteUrl from '@colorado-digital-service/colorado-design-system/icons/sprite.svg?url';

const render = (html: string) =>
  html.replaceAll('/icons/sprite.svg', spriteUrl);
const meta = {
  title: 'Components/Icon List',
  id: 'components-icon-list',
  render: () => render(fixture),
  parameters: { componentMetadata: metadata, controls: { disable: true } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
function state(name: string) {
  const example = examples.examples.find((item) => item.state === name);
  if (!example) throw new Error(`Missing icon list state: ${name}`);
  return render(example.html);
}
export const AllStates: Story = {};
export const Default: Story = { render: () => state('default') };
export const LongContent: Story = { render: () => state('long-content') };
export const RightToLeft: Story = { render: () => state('rtl') };
