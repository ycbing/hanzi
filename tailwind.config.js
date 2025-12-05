/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#4F46E5', // 靛蓝
        secondary: '#EC4899', // 粉红（适合田字格边框）
        paper: '#fdfbf7', // 米色纸张背景
      },
      fontFamily: {
        kai: ['"KaiTi"', '"STKaiti"', 'serif'], // 楷体，适合展示汉字
      }
    },
  },
  plugins: [],
}