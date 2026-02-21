# SignBridge Backend

FastAPI backend service for server-side gesture prediction and speech-to-sign conversion.

## Setup

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the server:
```bash
python app.py
```

Or with uvicorn:
```bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

- `GET /` - API information
- `GET /health` - Health check
- `POST /predict` - Predict gesture from landmark data
- `POST /speech-to-sign` - Convert speech to sign animation

## Project Structure

```
backend/
├── app.py              # Main FastAPI application
├── requirements.txt    # Python dependencies
├── models/            # Trained model files
├── routes/            # API route handlers
└── utils/             # Helper functions
```

## Testing

```bash
# Test the API
curl http://localhost:8000/health
```

## Deployment

Deploy to cloud platforms like AWS, GCP, or Heroku. Ensure the model files are included in the deployment package.
