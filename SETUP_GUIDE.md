# UniGuide - Setup Guide for New Developers

This guide provides detailed instructions for setting up the UniGuide project on a new machine, including troubleshooting common issues.

## Initial Setup

### Step 1: System Requirements

Ensure your system has the following requirements:

- **Operating System**: Windows 10/11, macOS (10.15+), or Linux (Ubuntu 20.04+)
- **RAM**: 8GB minimum (16GB recommended)
- **Disk Space**: At least 5GB of free space
- **Internet Connection**: Required for dependency installation

### Step 2: Install Required Software

1. **Install Python 3.8+**:
   - Download from [python.org](https://www.python.org/downloads/)
   - During installation, check "Add Python to PATH"
   - Verify installation: `python --version`

2. **Install Node.js and npm**:
   - Download LTS version from [nodejs.org](https://nodejs.org/)
   - Verify installation: 
     ```bash
     node --version
     npm --version
     ```



### Step 2: Install Python Dependencies

```bash
pip install -r requirements.txt
```

If you encounter issues:
```bash
pip install --upgrade pip
pip install -r requirements.txt --no-cache-dir
```



## Frontend Setup

### Step 1: Install Node.js Dependencies

```bash
cd frontend
npm install
```

If you encounter issues:
```bash
npm cache clean --force
npm install
```



## Running the Application

### Running Backend (Flask API)

```bash
# Make sure you're in the backend directory
cd backend

# Start the Flask server
npm start
```


### Running Frontend (React)

Open a new terminal window/tab (keep the backend running):

```bash
# Navigate to frontend directory
cd frontend

# Start the React development server
npm start
```

This should automatically open a browser window with the application. If not, navigate to `http://localhost:3000`.


## Project Structure Details

### Key Files and Directories

- `backend/app.py`: Main Flask application
- `backend/models/`: Database models
- `backend/routes/`: API endpoints
- `frontend/src/App.js`: Main React component
- `frontend/src/pages/`: React pages/views
- `frontend/src/components/`: Reusable React components
- `train.py`: Script for training the recommendation model
- `requirements.txt`: Python dependencies

