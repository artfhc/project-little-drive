from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import os
import shutil
from typing import List
import mimetypes

app = FastAPI(title="Little Drive - Local File Sharing")

# Configure CORS for local network access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure upload directory
UPLOAD_DIR = Path(__file__).parent.parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)


@app.get("/")
def read_root():
    return {"message": "Little Drive API - Local File Sharing", "version": "1.0.0"}


@app.get("/api/files")
def list_files(path: str = ""):
    """List all files and folders in the specified path"""
    try:
        target_path = UPLOAD_DIR / path

        if not target_path.exists():
            raise HTTPException(status_code=404, detail="Path not found")

        if not target_path.is_dir():
            raise HTTPException(status_code=400, detail="Path is not a directory")

        items = []
        for item in target_path.iterdir():
            item_info = {
                "name": item.name,
                "path": str(item.relative_to(UPLOAD_DIR)),
                "is_directory": item.is_dir(),
                "size": item.stat().st_size if item.is_file() else 0,
                "modified": item.stat().st_mtime,
            }
            items.append(item_info)

        # Sort: directories first, then files, both alphabetically
        items.sort(key=lambda x: (not x["is_directory"], x["name"].lower()))

        return {"items": items, "current_path": path}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...), path: str = ""):
    """Upload a file to the specified path"""
    try:
        target_dir = UPLOAD_DIR / path
        target_dir.mkdir(parents=True, exist_ok=True)

        file_path = target_dir / file.filename

        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        return {
            "message": "File uploaded successfully",
            "filename": file.filename,
            "path": str(file_path.relative_to(UPLOAD_DIR)),
            "size": file_path.stat().st_size
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@app.get("/api/download/{file_path:path}")
def download_file(file_path: str):
    """Download a file from the specified path"""
    try:
        target_file = UPLOAD_DIR / file_path

        if not target_file.exists():
            raise HTTPException(status_code=404, detail="File not found")

        if not target_file.is_file():
            raise HTTPException(status_code=400, detail="Path is not a file")

        # Guess mime type
        mime_type, _ = mimetypes.guess_type(str(target_file))

        return FileResponse(
            path=target_file,
            filename=target_file.name,
            media_type=mime_type or "application/octet-stream"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/delete/{file_path:path}")
def delete_file(file_path: str):
    """Delete a file or directory"""
    try:
        target = UPLOAD_DIR / file_path

        if not target.exists():
            raise HTTPException(status_code=404, detail="File or directory not found")

        if target.is_dir():
            shutil.rmtree(target)
        else:
            target.unlink()

        return {"message": "Deleted successfully", "path": file_path}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/create-folder")
def create_folder(path: str, name: str):
    """Create a new folder"""
    try:
        target_dir = UPLOAD_DIR / path / name
        target_dir.mkdir(parents=True, exist_ok=False)

        return {
            "message": "Folder created successfully",
            "path": str(target_dir.relative_to(UPLOAD_DIR))
        }

    except FileExistsError:
        raise HTTPException(status_code=400, detail="Folder already exists")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    # Bind to 0.0.0.0 to allow access from other devices on the network
    uvicorn.run(app, host="0.0.0.0", port=8000)
