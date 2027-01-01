# Deepfake Detection

Classifies images and short videos as real or fake, with a web page to upload media and read the result.

Final-year project at Jaypee Institute of Information Technology, Noida, supervised by Dr. Asmita Yadav.

## How it works

1. The React page sends an image or video to a FastAPI backend.
2. The backend checks the file. Videos can be up to 100 MB and 60 seconds long.
3. An EfficientNet-B0 model scores the image, or a second one scores up to eight frames spread across the video.
4. The video result averages the frame scores and compares them with a tuned threshold of 0.54.

## Results

| Model | Data | Accuracy | Other scores |
| --- | --- | --- | --- |
| Image | 900 test images, half real and half fake | 75.11% | ROC AUC 0.849 |
| Video | 900 validation videos, one real for every five fake | 74.67% | F1-score: 0.84 for fake, 0.44 for real |

The video data is imbalanced, so always answering "fake" would score 83.3% accuracy. The F1-scores show the gap better: the model finds fake videos well and real ones poorly.

Both models were trained on FaceForensics++ data. Training and validation videos were split by source identity, because a random split lets the same faces appear in both.

## Run it

The trained weights are not included. See `backend/models/README.md` for the files the API needs.

```bash
# API, on port 8000
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# Web page, in a second terminal
cd frontend
npm install
npm run dev
```

## Limitations

- The video model was not evaluated on its test split.
- The image data was split at random, so the same identity can appear in training and test images.
- Results can be wrong and should support human review, not replace it.

## Team

| Member | Work |
| --- | --- |
| Ayush Agrawal | Backend API |
| Suyash Vishnoi | Model training and evaluation |
| Ayush Gupta | Frontend and documentation |
