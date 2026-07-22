import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#202621",
        paper: "#f7f6f1",
        moss: "#315c45",
        line: "#d9ddd7",
      },
      boxShadow: { card: "0 1px 3px rgb(20 35 25 / 8%)" },
    },
  },
  plugins: [],
} satisfies Config;
