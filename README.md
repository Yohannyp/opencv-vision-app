# 🎯 OpenCV.js Computer Vision App with Face Detection

A modern web-based computer vision application powered by OpenCV.js that demonstrates real-time image processing and **face detection with visible green squares** directly in the browser.

## ✨ Features

### 📷 Input Sources
- **Webcam Support**: Real-time video processing from your camera
- **Image Upload**: Process static images from your device

### 🔧 Vision Processing Features
1. **Original**: Display unmodified image
2. **Grayscale**: Convert to grayscale
3. **Gaussian Blur**: Apply blur with adjustable kernel size
4. **Canny Edge Detection**: Detect edges with adjustable thresholds
5. **Binary Threshold**: Apply binary thresholding
6. **Contour Detection**: Find and draw contours with random colors
7. **Face Detection**: ✅ **Real-time face detection with BRIGHT GREEN SQUARES around faces!**

### ⚙️ Adjustable Parameters
- **Blur Kernel Size**: Control the amount of blur (3-31)
- **Canny Threshold 1**: Lower threshold for edge detection (0-255)
- **Canny Threshold 2**: Upper threshold for edge detection (0-255)

## 🚀 Quick Start

### Running the App

```bash
cd D:\YPMDC\AI_ArtificialIntelligence\CAI2840C\WindusrfProjects\opencv-vision-app
node server.js
```

Then open your browser to: **http://localhost:8001**

### 🐛 New Debug Features

The app now includes a **yellow debug panel** that shows:
- Model loading progress
- Download status from multiple sources
- Success/failure messages
- **"🔄 Reload Face Detection Model" button** to retry loading

**Always check this panel** to see if the model loaded successfully!

### Testing Face Detection

1. **Wait for the model to load** - You'll see: "✅ Face detection ready!"
2. **Use webcam**: Click "📷 Use Camera" and allow permissions
3. **Click "Face Detection"** button
4. **See bright green squares** appear around your face!
5. **Check the browser console** (F12) for debugging info

## 🎯 Face Detection - How It Works

### What You'll See
- **Bright GREEN outer square** (5px thick) around each detected face
- **Yellow inner square** for emphasis
- **Black label background** with "FACE 1", "FACE 2", etc.
- **Console logs** showing detection details

### Detection Parameters
```javascript
scaleFactor: 1.05    // More thorough detection
minNeighbors: 4      // Fewer false positives
minSize: 20x20       // Detect smaller faces
```

### Troubleshooting Face Detection

**If no faces are detected:**
1. ✅ Check browser console (F12) for error messages
2. ✅ Ensure "Face detection ready!" message appeared
3. ✅ Face the camera directly (frontal view works best)
4. ✅ Improve lighting - bright, even lighting is crucial
5. ✅ Move closer to the camera
6. ✅ Make sure your face is at least 20x20 pixels
7. ✅ Wait 2-5 seconds for the Haar Cascade to load

**Console Debugging:**
The app now logs detailed information:
- "Starting face detection..."
- "Detected X faces"
- Face coordinates: x, y, width, height
- Any errors that occur

## 📁 Project Structure

```
opencv-vision-app/
├── index.html          # Main application UI
├── styles.css          # Modern gradient design
├── app.js              # Enhanced face detection logic
├── server.js           # Node.js HTTP server (Port 8001)
├── package.json        # NPM configuration
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

## 🔧 Technical Details

### Face Detection Implementation

The face detection uses:
- **Haar Cascade Classifier** (haarcascade_frontalface_default.xml)
- **Viola-Jones Algorithm** for fast detection
- **Multi-scale detection** to find faces of different sizes
- **Green rectangle drawing** with cv.rectangle()
- **Text labels** with cv.putText()

### Enhanced Features
```javascript
// Bright green outer square
cv.rectangle(dst, point1, point2, [0, 255, 0, 255], 5);

// Yellow inner square for emphasis
cv.rectangle(dst, innerPoint1, innerPoint2, [255, 255, 0, 255], 2);

// Label with black background
cv.rectangle(dst, labelBg1, labelBg2, [0, 0, 0, 255], -1);
cv.putText(dst, "FACE 1", labelPos, font, scale, [0, 255, 0, 255], 3);
```

## 🎨 Visual Indicators

### Status Messages
- ⏳ "Loading face detection model..." - Model is downloading
- ✅ "Face detection ready!" - Ready to detect faces
- ✅ "Detected 1 face with GREEN SQUARE!" - Success!
- ⚠️ "No faces detected..." - Try improving conditions
- ❌ "Error during face detection..." - Check console

### Console Logs
Open browser console (F12) to see:
- Haar Cascade download progress
- File size and load status
- Number of faces detected
- Coordinates of each face
- Any errors or warnings

## 🌐 Browser Compatibility

Works best on:
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Safari 14+

Requires:
- WebAssembly support
- ES6 JavaScript
- HTML5 Canvas
- MediaDevices API (for camera)

## 📊 Performance

- **Real-time detection**: 15-30 FPS with webcam
- **Haar Cascade size**: ~930 KB (loads once)
- **Detection time**: Near-instant on modern hardware
- **Multiple faces**: Can detect several faces simultaneously

## 🐛 Common Issues

### "Face detection model failed to load"
- Check internet connection (needs to download from GitHub)
- Check browser console for specific error
- Try refreshing the page

### "No faces detected"
- Ensure good lighting
- Face the camera directly
- Move closer to camera
- Check console for "Detected 0 faces" message

### Slow performance
- Close other browser tabs
- Use smaller images
- Reduce camera resolution

## 📚 Learning Resources

- [OpenCV.js Documentation](https://docs.opencv.org/4.x/d5/d10/tutorial_js_root.html)
- [Haar Cascade Classifiers](https://docs.opencv.org/4.x/db/d28/tutorial_cascade_classifier.html)
- [Face Detection Tutorial](https://docs.opencv.org/4.x/d2/d99/tutorial_js_face_detection.html)

## 🎓 Educational Use

Perfect for:
- Learning computer vision concepts
- Understanding face detection algorithms
- Prototyping vision applications
- Teaching OpenCV.js

## 📝 Version

**Current Version**: 1.1.0
- ✅ Enhanced face detection with visible squares
- ✅ Improved debugging and console logging
- ✅ Better error handling
- ✅ Optimized detection parameters

## 🚀 Next Steps

Try these experiments:
1. **Multiple faces**: Get friends in front of the camera
2. **Different angles**: See how profile views work
3. **Lighting tests**: Try different lighting conditions
4. **Distance tests**: Move closer/farther from camera

---

**Server Running**: http://localhost:8001
**Status**: ✅ Face Detection Active with Green Squares!

Enjoy detecting faces! 👤✨
