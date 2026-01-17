#!/bin/bash
# Render build script for backend

echo "🚀 Starting Render build process..."

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Initialize database
echo "🗄️ Initializing database..."
node database/init.js

echo "✅ Build completed successfully!"