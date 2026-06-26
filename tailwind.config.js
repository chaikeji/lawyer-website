/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1A1A1A",
        graphite: "#1E1E1E",
        panel: "#222222",
        card: "#252525",
        text: "#E0E0E0",
        muted: "#B0B0B0",
        dim: "#808080",
        gold: "#C8A96E",
      },
      fontFamily: {
        serif: [
          '"Alibaba PuHuiTi 3.0"',
          '"Noto Sans SC"',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          "sans-serif",
        ],
        sans: [
          '"Alibaba PuHuiTi 3.0"',
          '"Noto Sans SC"',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          "sans-serif",
        ],
      },
      maxWidth: {
        reading: "1000px",
      },
    },
  },
  plugins: [],
};
