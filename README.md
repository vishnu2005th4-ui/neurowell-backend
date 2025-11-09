# NeuroWell Frontend (React + Vite)

A comprehensive mental wellness app with AI-powered features including face detection, emotion recognition, OCR, object counting, and more.

## Features

### Core Features
- **Mood Journal**: Daily mood tracking with Supabase persistence
- **AI Chat**: Mental wellness chatbot (connect to your backend API)
- **Analytics**: Visual mood trends and progress tracking
- **Drawing**: Cognitive test with drawing canvas
- **Voice Recording**: Audio emotion analysis
- **Webcam**: Face & emotion detection with real-time analysis

### Mental Wellness Features (Inspired by [MindLeap Mental Wellness](https://github.com/dev-pritamdutta/MindLeap-Mental-wellness))
- **Breathing Exercise**: Guided breathing exercises with visual feedback
- **Meditation**: Guided meditation sessions (5-20 minutes)
- **Self-Care Activities**: Trackable self-care activities by category
- **Resources**: Mental health articles and guides
- **Daily Affirmations**: Positive affirmations with favorites

### OpenCV Features (Inspired by [python-open-cv-projects](https://github.com/ipraveenkmr/python-open-cv-projects))
- **Face Detection**: Real-time face detection with landmarks
- **Emotion Recognition**: Detects emotions (happy, sad, angry, surprised, etc.)
- **OCR (Text Detection)**: Extract text from images using Tesseract.js
- **Object Counting**: Count objects in images (with color filtering)
- **Background Removal**: Remove backgrounds from images
- **Finger Counter**: Count fingers in real-time via webcam
- **Gesture Recognition**: Recognize hand gestures

### Authentication
- Supabase email/password auth
- OAuth (Google, GitHub)
- Password reset flow
- Protected routes

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Environment Setup

Create `.env.local` in the project root:

```env
# Supabase Auth
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Optional: Backend API URLs (for Python OpenCV features)
VITE_CHAT_API_URL=http://localhost:8000/api/chat
VITE_OBJECT_COUNT_API_URL=http://localhost:8000/api/object-count
VITE_BG_REMOVE_API_URL=http://localhost:8000/api/remove-background
VITE_FINGER_COUNT_API_URL=http://localhost:8000/api/finger-count
VITE_GESTURE_API_URL=http://localhost:8000/api/gesture-recognition
```

Restart the dev server after setting env.

## Face Detection Models Setup

For face detection and emotion recognition to work, you need to download face-api.js models:

1. Download models from: https://github.com/justadudewhohacks/face-api.js-models
2. Create a `public/models` folder in your project
3. Copy these model files to `public/models/`:
   - `tiny_face_detector_model-weights_manifest.json`
   - `tiny_face_detector_model-shard1`
   - `face_landmark_68_model-weights_manifest.json`
   - `face_landmark_68_model-shard1`
   - `face_recognition_model-weights_manifest.json`
   - `face_recognition_model-shard1`
   - `face_recognition_model-shard2`
   - `face_expression_model-weights_manifest.json`
   - `face_expression_model-shard1`

Alternatively, models will be loaded from CDN if not found locally.

## Backend API Integration

To use the full Python OpenCV features (object counting, background removal, finger counting, gesture recognition), you need to set up a backend API. The frontend will call these endpoints:

- `POST /api/object-count` - Count objects in image
- `POST /api/remove-background` - Remove background from image
- `POST /api/finger-count` - Count fingers in image
- `POST /api/gesture-recognition` - Recognize gestures

See the [python-open-cv-projects](https://github.com/ipraveenkmr/python-open-cv-projects) repository for Python backend examples.

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
