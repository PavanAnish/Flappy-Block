export const BLOCK_COLORS = [
  { id: 'sunshine', name: 'Sunshine', body: '#FFD34E', edge: '#AA7125', shine: '#FFF1A6', trail: '#FFF0A5' },
  { id: 'red', name: 'Cherry Red', body: '#FF646B', edge: '#A73546', shine: '#FFC1BD', trail: '#FFAAA8' },
  { id: 'pink', name: 'Bubblegum Pink', body: '#FF8FC7', edge: '#A74078', shine: '#FFD4E8', trail: '#FFC4E1' },
  { id: 'blue', name: 'Blueberry Blue', body: '#5389F5', edge: '#3150A2', shine: '#B9D7FF', trail: '#A9C9FF' },
  { id: 'green', name: 'Apple Green', body: '#78D65D', edge: '#398044', shine: '#C9F5A9', trail: '#B3ED91' },
  { id: 'purple', name: 'Lavender', body: '#B18BFA', edge: '#6E49AA', shine: '#E4D4FF', trail: '#D4BCFF' },
  { id: 'orange', name: 'Peach', body: '#FFAA63', edge: '#A85A2A', shine: '#FFE0AE', trail: '#FFD09D' },
  { id: 'mint', name: 'Mint', body: '#55D9BA', edge: '#258473', shine: '#BDF8E4', trail: '#A2F0D7' },
] as const;

export type BlockColor = typeof BLOCK_COLORS[number];
export type BlockColorId = BlockColor['id'];
export const DEFAULT_COLOR: BlockColorId = 'sunshine';
export function isBlockColorId(value: unknown): value is BlockColorId {
  return typeof value === 'string' && BLOCK_COLORS.some(color => color.id === value);
}
export function getBlockColor(id: BlockColorId): BlockColor {
  return BLOCK_COLORS.find(color => color.id === id) ?? BLOCK_COLORS[0];
}
