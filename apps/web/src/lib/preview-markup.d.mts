export function componentMarkup(
  code: string,
  spriteUrl?: string,
  cardImageUrl?: string,
): string;
export function previewCode(items: { label: string; markup: string }[]): string;
export function withAssetBase(markup: string, base?: string): string;
