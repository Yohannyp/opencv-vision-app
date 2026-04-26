// Global variables
let cv = null;
let videoStream = null;
let isVideoPlaying = false;
let currentMode = 'original';
let srcMat = null;
let faceCascade = null;
let isFaceCascadeLoaded = false;

// DOM elements
const videoInput = document.getElementById('videoInput');
const canvasInput = document.getElementById('canvasInput');
const canvasOutput = document.getElementById('canvasOutput');
const statusText = document.getElementById('statusText');
const fileInput = document.getElementById('fileInput');
const debugInfo = document.getElementById('debugInfo');
const reloadModelBtn = document.getElementById('reloadModelBtn');

// Buttons
const cameraBtn = document.getElementById('cameraBtn');
const originalBtn = document.getElementById('originalBtn');
const grayscaleBtn = document.getElementById('grayscaleBtn');
const blurBtn = document.getElementById('blurBtn');
const cannyBtn = document.getElementById('cannyBtn');
const thresholdBtn = document.getElementById('thresholdBtn');
const contourBtn = document.getElementById('contourBtn');
const faceDetectBtn = document.getElementById('faceDetectBtn');

// Sliders
const blurSlider = document.getElementById('blurSlider');
const blurValue = document.getElementById('blurValue');
const cannySlider1 = document.getElementById('cannySlider1');
const cannyValue1 = document.getElementById('cannyValue1');
const cannySlider2 = document.getElementById('cannySlider2');
const cannyValue2 = document.getElementById('cannyValue2');

// OpenCV.js ready callback
function onOpenCvReady() {
    cv = window.cv;
    updateStatus('OpenCV.js loaded successfully! Loading face detection model...');
    updateDebugInfo('OpenCV.js loaded. Starting model download...');
    console.log('OpenCV.js version:', cv.getBuildInformation());
    loadHaarCascade();
}

// Update debug info
function updateDebugInfo(message) {
    if (debugInfo) {
        debugInfo.innerHTML = message;
    }
}

// Load Haar Cascade for face detection
async function loadHaarCascade() {
    // Try multiple URLs in case one fails
    const cascadeUrls = [
        'https://raw.githubusercontent.com/opencv/opencv/4.x/data/haarcascades/haarcascade_frontalface_default.xml',
        'https://raw.githubusercontent.com/opencv/opencv/master/data/haarcascades/haarcascade_frontalface_default.xml',
        'https://cdn.jsdelivr.net/gh/opencv/opencv@4.x/data/haarcascades/haarcascade_frontalface_default.xml'
    ];
    
    updateStatus('⏳ Loading face detection model...');
    updateDebugInfo('Downloading Haar Cascade model...');
    console.log('🔄 Starting Haar Cascade download...');
    
    for (let i = 0; i < cascadeUrls.length; i++) {
        const url = cascadeUrls[i];
        console.log(`Trying URL ${i + 1}/${cascadeUrls.length}:`, url);
        updateDebugInfo(`Trying download source ${i + 1}/${cascadeUrls.length}...`);
        
        try {
            const response = await fetch(url);
            console.log('Response status:', response.status, response.statusText);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const buffer = await response.arrayBuffer();
            console.log('✅ Downloaded successfully! Size:', buffer.byteLength, 'bytes');
            
            if (buffer.byteLength < 1000) {
                throw new Error('File too small, probably not valid XML');
            }
            
            const data = new Uint8Array(buffer);
            
            // Remove old file if exists
            try {
                cv.FS_unlink('/haarcascade_frontalface_default.xml');
                console.log('Removed old cascade file');
            } catch (e) {
                // File doesn't exist, that's fine
            }
            
            // Create new file in virtual filesystem
            cv.FS_createDataFile('/', 'haarcascade_frontalface_default.xml', data, true, false, false);
            console.log('✅ File created in OpenCV virtual filesystem');
            
            // Load the classifier
            faceCascade = new cv.CascadeClassifier();
            faceCascade.load('haarcascade_frontalface_default.xml');
            
            console.log('Classifier loaded, checking if empty...');
            console.log('Is empty?', faceCascade.empty());
            
            if (!faceCascade.empty()) {
                isFaceCascadeLoaded = true;
                updateStatus('✅ FACE DETECTION READY! Click "Face Detection" to test.');
                updateDebugInfo('✅ <strong style="color: green;">Model loaded successfully!</strong><br>Cascade is ready for face detection.');
                console.log('🎉 SUCCESS! Face detection is ready to use!');
                return; // Success!
            } else {
                throw new Error('Classifier loaded but is empty');
            }
            
        } catch (err) {
            console.error(`❌ Failed with URL ${i + 1}:`, err.message);
            updateDebugInfo(`❌ Source ${i + 1} failed: ${err.message}<br>Trying next source...`);
            if (i === cascadeUrls.length - 1) {
                // Last URL failed
                console.error('❌ All URLs failed!');
                updateStatus('❌ Face detection failed to load. Try refreshing the page.');
                updateDebugInfo('❌ <strong style="color: red;">All download sources failed!</strong><br>Check internet connection or click reload button.');
                isFaceCascadeLoaded = false;
            }
        }
    }
}

// Reload model button handler
if (reloadModelBtn) {
    reloadModelBtn.addEventListener('click', () => {
        console.log('Manual reload triggered');
        updateDebugInfo('Reloading model...');
        isFaceCascadeLoaded = false;
        faceCascade = null;
        loadHaarCascade();
    });
}

// Utility class for error handling
class Utils {
    constructor(errorOutputId) {
        this.errorOutput = document.getElementById(errorOutputId);
    }
}

// Update status text
function updateStatus(message) {
    statusText.textContent = message;
}

// Highlight active button
function setActiveButton(activeBtn) {
    // Remove active class from all filter buttons
    const filterButtons = [originalBtn, grayscaleBtn, blurBtn, cannyBtn, thresholdBtn, contourBtn, faceDetectBtn];
    filterButtons.forEach(btn => btn.classList.remove('active'));
    
    // Add active class to current button
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
}

// Camera button handler
cameraBtn.addEventListener('click', async () => {
    try {
        if (isVideoPlaying) {
            stopCamera();
            cameraBtn.textContent = '📷 Use Camera';
            return;
        }

        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 640, height: 480 } 
        });
        
        videoStream = stream;
        videoInput.srcObject = stream;
        videoInput.style.display = 'block';
        isVideoPlaying = true;
        cameraBtn.textContent = '⏹️ Stop Camera';
        
        updateStatus('Camera started. Processing video stream...');
        
        videoInput.addEventListener('loadeddata', () => {
            processVideo();
        });
    } catch (err) {
        updateStatus('Error accessing camera: ' + err.message);
        console.error(err);
    }
});

// Stop camera
function stopCamera() {
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }
    videoInput.style.display = 'none';
    isVideoPlaying = false;
}

// File input handler
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    stopCamera();
    
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            canvasInput.width = img.width;
            canvasInput.height = img.height;
            const ctx = canvasInput.getContext('2d');
            ctx.drawImage(img, 0, 0);
            
            updateStatus('Image loaded successfully. Apply filters to process.');
            processImage();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
});

// Process video stream
function processVideo() {
    if (!isVideoPlaying || !cv) return;

    canvasInput.width = videoInput.videoWidth;
    canvasInput.height = videoInput.videoHeight;
    
    const ctx = canvasInput.getContext('2d');
    ctx.drawImage(videoInput, 0, 0);
    
    processImage();
    
    requestAnimationFrame(processVideo);
}

// Main image processing function
function processImage() {
    if (!cv) {
        updateStatus('OpenCV.js is still loading...');
        console.log('OpenCV not loaded yet');
        return;
    }

    console.log('processImage called, currentMode:', currentMode);
    console.log('Canvas dimensions:', canvasInput.width, 'x', canvasInput.height);

    try {
        // Check if canvas has content
        if (canvasInput.width === 0 || canvasInput.height === 0) {
            console.error('Canvas is empty! Width or height is 0');
            updateStatus('⚠️ No image loaded. Please start camera or upload an image.');
            return;
        }

        // Clean up previous mat
        if (srcMat) {
            srcMat.delete();
        }

        // Read image from canvas
        srcMat = cv.imread(canvasInput);
        console.log('Image read from canvas, size:', srcMat.rows, 'x', srcMat.cols);
        
        // Apply selected filter
        console.log('Applying filter:', currentMode);
        switch (currentMode) {
            case 'original':
                applyOriginal(srcMat);
                break;
            case 'grayscale':
                applyGrayscale(srcMat);
                break;
            case 'blur':
                console.log('Calling applyBlur...');
                applyBlur(srcMat);
                break;
            case 'canny':
                applyCanny(srcMat);
                break;
            case 'threshold':
                applyThreshold(srcMat);
                break;
            case 'contour':
                applyContour(srcMat);
                break;
            case 'faceDetect':
                applyFaceDetection(srcMat);
                break;
            default:
                applyOriginal(srcMat);
        }
    } catch (err) {
        updateStatus('❌ Error processing image: ' + err.message);
        console.error('Error in processImage:', err);
        console.error('Stack trace:', err.stack);
    }
}

// Filter implementations
function applyOriginal(src) {
    cv.imshow(canvasOutput, src);
    updateStatus('Showing original image.');
}

function applyGrayscale(src) {
    const dst = new cv.Mat();
    cv.cvtColor(src, dst, cv.COLOR_RGBA2GRAY);
    cv.imshow(canvasOutput, dst);
    dst.delete();
    updateStatus('Applied grayscale filter.');
}

function applyBlur(src) {
    try {
        console.log('Applying blur filter...');
        const dst = new cv.Mat();
        let ksize = parseInt(blurSlider.value);
        
        // Ensure kernel size is odd
        if (ksize % 2 === 0) {
            ksize += 1;
            blurSlider.value = ksize;
            blurValue.textContent = ksize;
        }
        
        console.log('Blur kernel size:', ksize);
        const kernelSize = new cv.Size(ksize, ksize);
        
        cv.GaussianBlur(src, dst, kernelSize, 0, 0, cv.BORDER_DEFAULT);
        cv.imshow(canvasOutput, dst);
        dst.delete();
        
        updateStatus(`✅ Applied Gaussian blur with kernel size ${ksize}x${ksize}.`);
        console.log('Blur applied successfully');
    } catch (err) {
        console.error('Error applying blur:', err);
        updateStatus('❌ Error applying blur: ' + err.message);
        cv.imshow(canvasOutput, src);
    }
}

function applyCanny(src) {
    const dst = new cv.Mat();
    const gray = new cv.Mat();
    
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    
    const threshold1 = parseInt(cannySlider1.value);
    const threshold2 = parseInt(cannySlider2.value);
    
    cv.Canny(gray, dst, threshold1, threshold2, 3, false);
    cv.imshow(canvasOutput, dst);
    
    gray.delete();
    dst.delete();
    updateStatus(`Applied Canny edge detection (T1: ${threshold1}, T2: ${threshold2}).`);
}

function applyThreshold(src) {
    const dst = new cv.Mat();
    const gray = new cv.Mat();
    
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.threshold(gray, dst, 127, 255, cv.THRESH_BINARY);
    cv.imshow(canvasOutput, dst);
    
    gray.delete();
    dst.delete();
    updateStatus('Applied binary threshold.');
}

function applyContour(src) {
    const dst = cv.Mat.zeros(src.rows, src.cols, cv.CV_8UC3);
    const gray = new cv.Mat();
    const edges = new cv.Mat();
    const contours = new cv.MatVector();
    const hierarchy = new cv.Mat();
    
    // Convert to grayscale and detect edges
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.Canny(gray, edges, 50, 150, 3, false);
    
    // Find contours
    cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
    
    // Draw contours
    for (let i = 0; i < contours.size(); i++) {
        const color = new cv.Scalar(
            Math.random() * 255,
            Math.random() * 255,
            Math.random() * 255
        );
        cv.drawContours(dst, contours, i, color, 2, cv.LINE_8, hierarchy, 0);
    }
    
    cv.imshow(canvasOutput, dst);
    
    gray.delete();
    edges.delete();
    contours.delete();
    hierarchy.delete();
    dst.delete();
    
    updateStatus(`Found and drew ${contours.size()} contours.`);
}

function applyFaceDetection(src) {
    if (!isFaceCascadeLoaded || !faceCascade) {
        updateStatus('Face detection model is still loading. Please wait...');
        cv.imshow(canvasOutput, src);
        return;
    }
    
    try {
        const gray = new cv.Mat();
        const faces = new cv.RectVector();
        const dst = src.clone();
        
        // Convert to grayscale
        cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
        
        console.log('Starting face detection...');
        
        // Detect faces with adjusted parameters for better detection
        faceCascade.detectMultiScale(
            gray,
            faces,
            1.05,  // scaleFactor - smaller = more thorough but slower
            4,     // minNeighbors - higher = fewer false positives
            0,     // flags
            new cv.Size(20, 20),  // minSize - smaller minimum face size
            new cv.Size(0, 0)     // maxSize - no limit
        );
        
        const faceCount = faces.size();
        console.log(`Detected ${faceCount} faces`);
        
        // Get blur kernel size from slider
        const ksize = parseInt(blurSlider.value);
        console.log('Blur kernel size for faces:', ksize);
        
        // Process each detected face
        for (let i = 0; i < faceCount; i++) {
            const face = faces.get(i);
            console.log(`Face ${i + 1}: x=${face.x}, y=${face.y}, w=${face.width}, h=${face.height}`);
            
            // Extract face region
            const faceRect = new cv.Rect(face.x, face.y, face.width, face.height);
            const faceROI = dst.roi(faceRect);
            
            // Apply blur to face region
            const blurredFace = new cv.Mat();
            const kernelSize = new cv.Size(ksize, ksize);
            cv.GaussianBlur(faceROI, blurredFace, kernelSize, 0, 0, cv.BORDER_DEFAULT);
            
            // Copy blurred face back to the image
            blurredFace.copyTo(faceROI);
            
            // Cleanup
            faceROI.delete();
            blurredFace.delete();
            
            // Draw rectangle around blurred face
            const color = new cv.Scalar(0, 255, 0, 255); // Bright green
            cv.rectangle(
                dst, 
                new cv.Point(face.x, face.y),
                new cv.Point(face.x + face.width, face.y + face.height),
                color,
                5,  // Thicker line
                cv.LINE_8,
                0
            );
            
            // Add label
            const label = `BLURRED FACE ${i + 1}`;
            const fontScale = 1.0;
            const thickness = 2;
            
            // Draw text background (black rectangle)
            cv.rectangle(
                dst,
                new cv.Point(face.x, face.y - 30),
                new cv.Point(face.x + 200, face.y - 5),
                new cv.Scalar(0, 0, 0, 255),
                -1  // Filled rectangle
            );
            
            // Draw text
            cv.putText(
                dst,
                label,
                new cv.Point(face.x + 5, face.y - 10),
                cv.FONT_HERSHEY_DUPLEX,
                fontScale,
                new cv.Scalar(0, 255, 0, 255),
                thickness
            );
        }
        
        cv.imshow(canvasOutput, dst);
        
        // Cleanup
        gray.delete();
        faces.delete();
        dst.delete();
        
        if (faceCount === 0) {
            updateStatus('⚠️ No faces detected. Try: better lighting, face camera directly, move closer.');
        } else if (faceCount === 1) {
            updateStatus(`✅ Detected 1 face and BLURRED it! (Kernel: ${ksize})`);
        } else {
            updateStatus(`✅ Detected ${faceCount} faces and BLURRED them! (Kernel: ${ksize})`);
        }
    } catch (err) {
        updateStatus('❌ Error during face detection: ' + err.message);
        console.error('Face detection error:', err);
        cv.imshow(canvasOutput, src);
    }
}

// Button event listeners
originalBtn.addEventListener('click', () => {
    currentMode = 'original';
    setActiveButton(originalBtn);
    if (srcMat) processImage();
});

grayscaleBtn.addEventListener('click', () => {
    currentMode = 'grayscale';
    setActiveButton(grayscaleBtn);
    if (srcMat) processImage();
});

blurBtn.addEventListener('click', () => {
    console.log('Blur button clicked');
    currentMode = 'blur';
    setActiveButton(blurBtn);
    console.log('Current mode set to:', currentMode);
    if (srcMat) {
        console.log('Processing image with blur filter...');
        processImage();
    } else {
        console.log('No source image available. Please load an image or start camera first.');
        updateStatus('⚠️ Please load an image or start camera first!');
    }
});

cannyBtn.addEventListener('click', () => {
    currentMode = 'canny';
    setActiveButton(cannyBtn);
    if (srcMat) processImage();
});

thresholdBtn.addEventListener('click', () => {
    currentMode = 'threshold';
    setActiveButton(thresholdBtn);
    if (srcMat) processImage();
});

contourBtn.addEventListener('click', () => {
    currentMode = 'contour';
    setActiveButton(contourBtn);
    if (srcMat) processImage();
});

faceDetectBtn.addEventListener('click', () => {
    currentMode = 'faceDetect';
    setActiveButton(faceDetectBtn);
    if (srcMat) processImage();
});

// Slider event listeners
blurSlider.addEventListener('input', (e) => {
    blurValue.textContent = e.target.value;
    if (currentMode === 'blur' && srcMat) {
        processImage();
    }
});

cannySlider1.addEventListener('input', (e) => {
    cannyValue1.textContent = e.target.value;
    if (currentMode === 'canny' && srcMat) {
        processImage();
    }
});

cannySlider2.addEventListener('input', (e) => {
    cannyValue2.textContent = e.target.value;
    if (currentMode === 'canny' && srcMat) {
        processImage();
    }
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    stopCamera();
    if (srcMat) {
        srcMat.delete();
    }
});
