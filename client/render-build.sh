#!/bin/bash
# Render build script for frontend

echo "🚀 Starting frontend build process..."

# Set environment variables
export CI=false
export GENERATE_SOURCEMAP=false

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build the app
echo "🔨 Building React app..."
npm run build

# Verify build output
echo "✅ Build verification..."
ls -la build/

echo "✅ Frontend build completed successfully!"