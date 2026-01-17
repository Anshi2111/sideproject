@echo off
echo Starting Personal Finance App...
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "cd server && npm run dev"

echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul

echo Starting Frontend...
start "Frontend" cmd /k "cd client && npm start"

echo Waiting 10 seconds for frontend to start...
timeout /t 10 /nobreak >nul

echo Starting LocalTunnel...
start "LocalTunnel" cmd /k "lt --port 3000"

echo.
echo All services are starting up!
echo.
echo Wait for:
echo 1. Backend: "Server running on port 5000"
echo 2. Frontend: "Compiled successfully!"
echo 3. LocalTunnel: "your url is: https://..."
echo.
echo Then open the LocalTunnel URL in your browser!
pause