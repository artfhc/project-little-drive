# Little Drive

A local network file sharing web application that allows you to upload, download, and browse files across devices on your internal WiFi network.

## Features

- 📁 Browse files and folders with an intuitive UI
- ⬆️ Upload multiple files at once
- ⬇️ Download files to any device
- 🗂️ Create and organize folders
- 🗑️ Delete files and folders
- 📱 Responsive design for mobile and desktop
- 🌐 Access from any device on your local network

## Tech Stack

**Backend:**
- Python 3.9+
- FastAPI
- Uvicorn

**Frontend:**
- React 18
- TypeScript
- Vite
- Axios

## Prerequisites

- Python 3.9 or higher
- Node.js 18 or higher
- npm or yarn

## Installation

### 1. Clone the repository

```bash
cd project-little-drive
```

### 2. Set up the backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Set up the frontend

```bash
cd frontend
npm install
```

## Running the Application

You need to run both the backend and frontend servers.

### Start the Backend

```bash
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
python main.py
```

The backend API will be available at `http://0.0.0.0:8000` (accessible from other devices on your network).

### Start the Frontend

In a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:3000` and also accessible from other devices at `http://your-local-ip:3000`.

## Accessing from Other Devices

1. Find your computer's local IP address:
   - **macOS/Linux**: Run `ifconfig` or `ip addr` and look for your local IP (usually starts with 192.168.x.x or 10.0.x.x)
   - **Windows**: Run `ipconfig` and look for IPv4 Address

2. On another device on the same network, open a browser and navigate to:
   ```
   http://YOUR_LOCAL_IP:3000
   ```

   Example: `http://192.168.1.100:3000`

## Development

### Backend Development

The backend API runs on FastAPI with hot-reload enabled. Any changes to Python files will automatically restart the server.

API endpoints:
- `GET /api/files?path=` - List files and folders
- `POST /api/upload?path=` - Upload files
- `GET /api/download/{file_path}` - Download a file
- `DELETE /api/delete/{file_path}` - Delete a file or folder
- `POST /api/create-folder?path=&name=` - Create a new folder

### Frontend Development

The frontend uses Vite with React and TypeScript. Changes are hot-reloaded automatically.

```bash
cd frontend
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

### File Storage

Uploaded files are stored in the `uploads/` directory at the root of the project. This directory is created automatically when the backend starts.

## Production Build

### Backend

The backend is production-ready by default. For deployment:

```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend

Build the frontend for production:

```bash
cd frontend
npm run build
```

The production files will be in `frontend/dist/`. You can serve these with any static file server or configure the backend to serve them.

## Security Notes

This application is designed for **local network use only**. Do not expose it to the public internet without proper authentication and security measures:

- The API accepts connections from any origin (CORS is set to `*`)
- There is no user authentication
- Files are stored without encryption
- Suitable for trusted local networks only

## Troubleshooting

**Backend won't start:**
- Make sure port 8000 is not in use
- Verify Python version is 3.9 or higher
- Check that all dependencies are installed

**Frontend can't connect to backend:**
- Ensure the backend is running on port 8000
- Check that both servers are running
- Verify your firewall isn't blocking the connection

**Can't access from other devices:**
- Ensure all devices are on the same WiFi network
- Check your computer's firewall settings
- Verify you're using the correct local IP address

## License

MIT
