# Setup and Deployment Instructions

This document provides technical instructions for running the **CloudPedagogy AI System Navigator** locally and deploying it to production.

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)

## 🛠️ Local Development

To run the application locally for development:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173/`.

## 🏗️ Production Build

To create an optimized production build:

1. **Build the project:**
   ```bash
   npm run build
   ```
   This command runs the TypeScript compiler and Vite build process. The output will be generated in the `dist/` directory.

2. **Preview the production build:**
   To test the production build locally before deployment:
   ```bash
   python3 -m http.server 8000 --directory dist
   ```
   Open your browser to `http://localhost:8000/`.

## ☁️ S3 Deployment

The AI System Navigator is designed to be hosted as a static website on Amazon S3.

1. **Build the project** as described above.
2. **Upload the contents** of the `dist/` folder to your S3 bucket.
3. **Configure S3 for static website hosting**:
   - Enable "Static website hosting" in the bucket properties.
   - Set `index.html` as the index document.
4. **Ensure permissions** are set correctly (e.g., Public Read if hosting a public site).

### Deployment Parameters
- **Base URL**: The app is configured with `base: "./"` in `vite.config.ts`, allowing it to be served from any subpath or bucket root.
- **Routing**: Since this is a single-page application (SPA) without client-side routing logic in the URL (uses internal state), no special 404 redirection to `index.html` is strictly required for S3.
