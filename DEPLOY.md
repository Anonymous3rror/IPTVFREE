# Deployment Guide for BDIX Live TV

This application is ready to be deployed to **Vercel** or **Cloudflare Pages**.

## Option 1: Vercel (Recommended)

Vercel is the easiest platform for this app because it supports the Node.js API (Proxy & Settings) seamlessly.

### Steps:
1.  **Push to GitHub**: Upload your code to a GitHub repository.
2.  **Connect to Vercel**:
    *   Go to [vercel.com](https://vercel.com) and sign in.
    *   Click **"Add New"** -> **"Project"**.
    *   Import your GitHub repository.
3.  **Configure**:
    *   Vercel will automatically detect the **Vite** framework.
    *   **Build Command**: `npm run build`
    *   **Output Directory**: `dist`
4.  **Deploy**: Click **Deploy**. Your site will be live at `your-project.vercel.app`.

---

## Option 2: Cloudflare Pages

### Steps:
1.  **Push to GitHub**: Upload your code to a GitHub repository.
2.  **Connect to Cloudflare**:
    *   Go to your [Cloudflare Dashboard](https://dash.cloudflare.com).
    *   Go to **Workers & Pages** -> **Create application** -> **Pages** -> **Connect to Git**.
    *   Select your repository.
3.  **Build Settings**:
    *   **Framework preset**: Vite
    *   **Build command**: `npm run build`
    *   **Build output directory**: `dist`
4.  **Environment Variables**:
    *   If you have any custom API keys, add them in the "Settings" -> "Environment variables" section.
5.  **Important Note on API**:
    *   Cloudflare Pages handles static files perfectly.
    *   However, the custom Node.js Express server (`/api`) requires **Cloudflare Functions**.
    *   The current project is optimized for Vercel's serverless structure. For Cloudflare, you might need to adapt the `api/index.ts` logic into the `functions/` directory.

---

## Option 3: Direct File Upload (Without GitHub)

If you don't want to use GitHub, you can deploy directly using these methods:

### Method A: Vercel CLI (Full-Stack Support)
This is the best method since it preserves the `/api` functionality.
1.  **Build the app**: Run `npm run build` in your terminal.
2.  **Install Vercel CLI**: `npm i -g vercel` (on your local machine).
3.  **Deploy**: Open your terminal in the project folder and type:
    ```bash
    vercel
    ```
4.  Follow the prompts to link your account and deploy. It will upload your files directly.

### Method B: Netlify Drag & Drop (Static Only)
*Note: This will only deploy the frontend. The proxy and server-side settings in `/api` will not work unless configured as Netlify Functions.*
1.  **Build the app**: Run `npm run build`.
2.  **Locate 'dist' folder**: This folder contains your compiled website.
3.  **Upload**: Go to [Netlify Drop](https://app.netlify.com/drop) and drag your `dist` folder into the browser.
4.  Your site will be live instantly.

### Method C: Cloudflare Pages Direct Upload
1.  **Build the app**: Run `npm run build`.
2.  **Cloudflare Dashboard**: Go to **Workers & Pages** -> **Create application** -> **Pages** -> **Upload assets**.
3.  **Project Name**: Enter a name for your project.
4.  **Upload**: Drag and drop the `dist` folder into the upload area.
5.  **Deploy**: Click **Deploy site**.

*Advanced (CLI):* You can also use the terminal:
```bash
npx wrangler pages deploy dist
```

---

## Important: Production Build
Before any deployment, ensure you generate the latest `dist` folder by running:
```bash
npm run build
```
