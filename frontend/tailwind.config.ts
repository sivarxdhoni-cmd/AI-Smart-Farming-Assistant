import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#166534",
          dark: "#14532D",
          light: "#DCFCE7",
        },
        fresh: {
          DEFAULT: "#22C55E",
          dark: "#16A34A",
        },
        cream: "#F8FAF5",
        harvest: "#FACC15",
      },
    },
  },
  plugins: [],
};

export default config;
