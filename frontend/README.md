# Industrial Symbiosis Frontend

Modern React frontend for the Industrial Symbiosis Platform.

## Features

- 📊 Dashboard with statistics and quick actions
- 📤 Document upload with drag-and-drop
- 🏢 Company profile browsing and search
- 🔗 Match viewing and confirmation
- 🎨 Modern UI with Tailwind CSS
- 📱 Responsive design

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Navigation
- **Axios** - HTTP client
- **Tailwind CSS** - Styling

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a local env file (copy from `env.example`):
```bash
cp env.example .env.local
```

3. Update the new env file with your Gemini API key (`VITE_GEMINI_API_KEY`) and backend URL if needed.

4. Start development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
frontend/
├── src/
│   ├── components/     # Reusable components
│   │   ├── Layout.jsx
│   │   ├── ProfileCard.jsx
│   │   ├── MatchCard.jsx
│   │   └── FileUpload.jsx
│   ├── pages/          # Page components
│   │   ├── Dashboard.jsx
│   │   ├── Upload.jsx
│   │   ├── Profiles.jsx
│   │   ├── ProfileDetail.jsx
│   │   └── Matches.jsx
│   ├── services/       # API services
│   │   └── api.js
│   ├── App.jsx         # Main app component
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── public/             # Static assets
├── index.html
└── package.json
```

## API Integration

The frontend connects to the Go backend API at `http://localhost:8080/api/v1` by default.

Make sure the backend is running before starting the frontend.

## Development

- The dev server includes hot module replacement (HMR)
- API proxy is configured in `vite.config.js` to avoid CORS issues
- All API calls are centralized in `src/services/api.js`

