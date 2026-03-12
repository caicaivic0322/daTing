import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sand: "#f7f0e8",
        ink: "#111111",
        ember: "#a55233",
        blush: "#d9b8aa",
        pine: "#29453d"
      },
      fontFamily: {
        display: ["'Cormorant Garamond'", "'Noto Serif SC'", "serif"],
        body: ["'Manrope'", "'Noto Sans SC'", "sans-serif"]
      },
      boxShadow: {
        panel: "0 18px 60px rgba(17, 17, 17, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
