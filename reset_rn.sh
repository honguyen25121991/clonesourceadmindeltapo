#!/bin/bash

echo "=============================="
echo " React Native Reset Script"
echo "=============================="

# Dừng nếu có lỗi
set -e

# Về thư mục root project
PROJECT_ROOT=$(pwd)

echo "👉 Cleaning node_modules..."
rm -rf node_modules

echo "👉 Cleaning yarn cache..."
yarn cache clean

echo "👉 Installing packages..."
yarn install

echo "👉 Cleaning Android build..."
cd android
./gradlew clean
cd "$PROJECT_ROOT"

echo "👉 Resetting Metro cache..."
npx react-native start --reset-cache &

echo "=============================="
echo " Done! Now you can run:"
echo " npx react-native run-android"
echo "=============================="
