/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/tailwind.config.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        jade: "#2E8B57",
        sand: "#F5E6C8",
        gold: "#D4AF37",
        ink: "#1E293B"
      }
    }
  },
  plugins: []
};
