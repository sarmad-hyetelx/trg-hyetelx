/** @type {import('tailwindcss').Config} */
export const content = [
  "./src/**/*.{js,jsx,ts,tsx}",
];
export const important = true;
export const darkMode = 'class';
export const theme = {
  extend: {
    colors: {
      deepTeal: '#03726C',
    },
    screens: {
      'max-1318': { max: '1318px' },
    },
  },
};
export const plugins = [];