/**
 * Base Configuration & Environment Definitions for PollOrbit Tests
 */

export const config = {
  local: {
    apiUrl: process.env.API_BASE_URL || 'http://localhost:8080',
    uiUrl: process.env.UI_BASE_URL || 'http://localhost:3000'
  },
  live: {
    // API is hosted on Render
    apiUrl: 'https://pollorbit.onrender.com',
    // UI is hosted on GitHub Pages
    uiUrl: 'https://kumarniket.github.io/pollOrbit'
  }
};
