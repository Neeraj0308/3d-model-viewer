# 3D Product Viewer

A full-stack 3D Product Viewer application built using the MERN stack and Three.js. It allows users to view, interact with, and customize 3D product models directly in the browser.

## Live Demo

- **Frontend:** https://3d-model-viewer-pwc7hr5vg-ayanpatel0308-gmailcoms-projects.vercel.app/
- **Backend API:** https://threed-model-viewer-oqsp.onrender.com
- **GitHub Repository:** https://github.com/Neeraj0308/3d-model-viewer

## Features

- Interactive 3D model rendering using Three.js.
- Load GLB 3D models.
- Rotate, zoom, and pan using OrbitControls.
- Upload custom GLB models.
- Change the 3D viewer background color.
- Toggle wireframe mode.
- Display model information, including name, format, and file size.
- Save and retrieve viewer settings using MongoDB.
- Responsive user interface.
- Upload progress and success/error notifications.

## Tech Stack

### Frontend

- React.js
- Vite
- Three.js
- Axios
- CSS

### Backend

- Node.js
- Express.js
- Multer
- MongoDB
- Mongoose

### Deployment

- Vercel – Frontend hosting
- Render – Backend hosting
- MongoDB Atlas – Cloud database

## Project Structure

```text
3d-product-viewer/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   └── Viewer.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   └── ViewerSettings.js
│   ├── routes/
│   │   ├── uploadRoutes.js
│   │   └── settingsRoutes.js
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Neeraj0308/3d-model-viewer.git
cd 3d-model-viewer
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm start
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

## API Endpoints

| Method | Endpoint             | Description           |
| ------ | -------------------- | --------------------- |
| GET    | `/api/settings`      | Fetch viewer settings |
| POST   | `/api/settings`      | Save viewer settings  |
| POST   | `/api/models/upload` | Upload a 3D model     |
| GET    | `/`                  | Backend health check  |

## How It Works

1. React provides the user interface.
2. Three.js renders the 3D model inside the browser.
3. GLTFLoader loads GLB models.
4. OrbitControls enables rotation, zoom, and pan.
5. Express handles model uploads and viewer settings.
6. Multer processes uploaded model files.
7. MongoDB stores the viewer configuration.
8. Axios connects the frontend to the backend API.

## Future Improvements

- Permanent cloud storage for uploaded 3D models.
- HDR environment lighting.
- Material and texture customization.
- Interactive product hotspots.
- Improved performance through code splitting and optimization.

## Author

**Neeraj Patel**

- GitHub: [Neeraj0308](https://github.com/Neeraj0308)

---

Built with React, Three.js, Node.js, Express, and MongoDB.
