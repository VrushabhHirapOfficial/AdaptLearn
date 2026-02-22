# AdaptLearn Frontend

This project is the frontend for AdaptLearn, built with React and Vite.

## Getting Started

### Prerequisites

Before starting the frontend application, you must start the transcript API server to ensure video transcripts and recommendations work correctly.

1.  **Start the Transcript API:**
    Install dependencies and start the server:
    ```bash
    npm install express cors youtube-transcript
    node api_server.js
    ```
    The server runs on port 3000 by default.

2.  **Install AdaptIQ Chrome Extension:**
    Download the `adaptiq-chrome-extension` repository locally and load it into your browser (Chrome/Edge) via the "Load unpacked" option in the Extensions developer mode.

### Running the Frontend

Once the API server is running on port 3000, you can start the frontend development server:

```bash
npm install
npm run dev
```

---

## Technical Details

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Troubleshooting

### YouTube API Error 403
If you encounter a `403 Forbidden` error:
1.  Ensure **YouTube Data API v3** is enabled in [Google Cloud Console](https://console.cloud.google.com/).
2.  Check for **API Key restrictions** (Referrers/IPs) and ensure `localhost:5174` is allowed.
3.  Verify the API Key in your `.env` file is correct and has no leading/trailing spaces.

### Transcript CORS Issues
The `api_server.js` provided includes CORS headers. Ensure you start it using `node api_server.js` after running `npm install express cors youtube-transcript`.
