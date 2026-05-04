export const THEMES = [
  {
    id: 'violet',
    name: 'ナイト',
    workColor: '#6c63ff',
    workBg: '#1a1530',
    swatch: ['#6c63ff', '#4a4580', '#2a2060'],
  },
  {
    id: 'forest',
    name: 'フォレスト',
    workColor: '#2ec4b6',
    workBg: '#0a1f1e',
    swatch: ['#2ec4b6', '#1a8a80', '#0d4a46'],
  },
  {
    id: 'sunset',
    name: 'サンセット',
    workColor: '#ff6b6b',
    workBg: '#1f0e0e',
    swatch: ['#ff6b6b', '#cc4a4a', '#7a2020'],
  },
];

export function getTheme(id) {
  return THEMES.find(t => t.id === id) ?? THEMES[0];
}
