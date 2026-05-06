/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14213d",
        mist: "#f6f8fb",
        line: "#d8e0ea",
      },
      boxShadow: {
        soft: "0 14px 34px rgba(20, 33, 61, 0.08)",
      },
    },
  },
  plugins: [],
};
