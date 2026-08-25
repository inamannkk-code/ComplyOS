/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'bg-app': '#F8F9FA',
        'bg-surface': '#FFFFFF',
        'bg-hover': '#F1F3F5',
        'bg-active': '#E9ECEF',
        bg: {
          app: '#F8F9FA',
          surface: '#FFFFFF',
          hover: '#F1F3F5',
          active: '#E9ECEF',
        },
        primary: {
          DEFAULT: '#0066CC',
          hover: '#0052A3',
          active: '#003F80',
          light: '#E6F0FA',
        },
        accent: {
          DEFAULT: '#10B981',
          hover: '#059669',
          active: '#047857',
          light: '#ECFDF5',
        },
        status: {
          info: '#0D6EFD',
          success: '#198754',
          warning: '#F59E0B',
          danger: '#DC3545',
        },
        border: {
          DEFAULT: '#E2E8F0',
          hover: '#CBD5E1',
          focus: '#0066CC',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
        xxl: '48px',
      },
      borderRadius: {
        sm: '6px',
        md: '8px',
        lg: '12px',
      },
    },
  },
  plugins: [],
};
