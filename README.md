# AdaptLearn Frontend

This project is the frontend for AdaptLearn, built with React and Vite.

## Getting Started

### Prerequisites

Before starting the frontend application, you must start the transcript API server to ensure video transcripts and recommendations work correctly.

1.  **Start the Transcript API:**
    Navigate to the directory containing `api_server.js` and run:
    ```bash
    PORT=3000 node api_server.js
    ```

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

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
