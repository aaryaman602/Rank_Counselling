# VITEEE Rank Counselling Engine

A web-based counselling recommendation application that evaluates
historical VITEEE cutoff information and generates personalised
college and branch recommendations.

## Technology Stack

### Frontend
- React
- Tailwind CSS
- React Router
- Axios
- jsPDF

### Backend
- Python
- FastAPI
- Uvicorn
- Pandas

## Project Structure

- backend/ - FastAPI application and recommendation engine
- backend/data/ - Historical cutoff dataset
- frontend/ - React application
- render.yaml - Backend deployment configuration

## Backend API

- GET /api/exams
- POST /api/recommend

## Deployment

The backend is configured for deployment through Render using
the render.yaml file.

The frontend can be deployed as a Render Static Site.

Frontend build command:

npm install && npm run build

Frontend publish directory:

build

Frontend environment variable:

REACT_APP_BACKEND_URL

Set this variable to the deployed backend URL in the hosting
dashboard before building the frontend.

For React Router navigation, configure a rewrite:

Source: /*
Destination: /index.html

## Data Disclaimer

Recommendations are indicative and depend on the historical
cutoff dataset included in this repository.

They are not official admission predictions and do not
guarantee admission.
