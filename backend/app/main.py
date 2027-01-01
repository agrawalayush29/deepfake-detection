
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io

from .predictor import predict, predict_video_frames
from .video_utils import extract_video_frames

app = FastAPI(title="Deepfake Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Deepfake Detection API is running"
    }


@app.post("/predict")
async def predict_image(file: UploadFile = File(...)):

    contents = await file.read()

    try:
        image = Image.open(
            io.BytesIO(contents)
        ).convert("RGB")

        return predict(image)

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


@app.post("/predict-video")
async def predict_video(file: UploadFile = File(...)):

    allowed_extensions = (
        ".mp4", ".mov", ".avi", ".mkv"
    )

    if not file.filename.lower().endswith(allowed_extensions):
        raise HTTPException(
            status_code=400,
            detail="Unsupported video format."
        )

    contents = await file.read()

    if len(contents) > 100 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Video must be smaller than 100 MB."
        )

    try:
        frames = extract_video_frames(contents)

        result = predict_video_frames(frames)

        return result

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception as e:
        print("Video prediction error:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Video prediction failed."
        )
