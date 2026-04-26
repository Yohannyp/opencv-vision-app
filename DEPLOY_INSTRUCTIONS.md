# 🚀 Deploy to Netlify - Step by Step

## Quick Deployment Steps

### Step 1: Install Netlify CLI

Open PowerShell or Command Prompt and run:

```bash
npm install -g netlify-cli
```

Wait for installation to complete.

---

### Step 2: Navigate to Your Project

```bash
cd D:\YPMDC\AI_ArtificialIntelligence\CAI2840C\WindusrfProjects\opencv-vision-app
```

---

### Step 3: Login to Netlify

```bash
netlify login
```

This will:
- Open your browser
- Ask you to authorize Netlify CLI
- Click "Authorize" button
- Return to terminal

---

### Step 4: Deploy Your App

```bash
netlify deploy --prod
```

You'll be asked a few questions:

**Question 1**: "Create & configure a new site"
- Press **Enter** (yes)

**Question 2**: "Team"
- Select your team (usually your username)
- Press **Enter**

**Question 3**: "Site name" (optional)
- Type: `opencv-face-blur-vision` (or leave blank for random name)
- Press **Enter**

**Question 4**: "Publish directory"
- Type: `.` (just a dot)
- Press **Enter**

---

### Step 5: Get Your Public URL

After deployment completes, you'll see:

```
✔ Deploy is live!

Website URL:  https://opencv-face-blur-vision.netlify.app
```

**This is your shareable link!** 🎉

---

## 📋 Complete Command Sequence

Copy and paste these commands one by one:

```bash
# 1. Install Netlify CLI
npm install -g netlify-cli

# 2. Navigate to project
cd D:\YPMDC\AI_ArtificialIntelligence\CAI2840C\WindusrfProjects\opencv-vision-app

# 3. Login
netlify login

# 4. Deploy
netlify deploy --prod
```

When asked for "Publish directory", type: `.`

---

## ✅ After Deployment

Your app will be live at a URL like:
```
https://opencv-face-blur-vision.netlify.app
```

You can share this link with anyone in the world! 🌍

---

## 🔄 Update Your App Later

If you make changes and want to update:

```bash
cd D:\YPMDC\AI_ArtificialIntelligence\CAI2840C\WindusrfProjects\opencv-vision-app
netlify deploy --prod
```

Same URL, updated content!

---

## 🐛 Troubleshooting

### "npm not found"
Install Node.js first: https://nodejs.org/

### "netlify not found" after install
Close and reopen your terminal/PowerShell

### Deployment fails
Make sure you're in the correct directory:
```bash
cd D:\YPMDC\AI_ArtificialIntelligence\CAI2840C\WindusrfProjects\opencv-vision-app
dir
```
You should see: index.html, styles.css, app.js

---

## 📱 Features That Work on Netlify

✅ Face Detection + Blur
✅ All filters (Grayscale, Blur, Edge Detection, etc.)
✅ Webcam access (users need to allow camera)
✅ Image upload
✅ All sliders and controls

---

Ready to deploy? Run the commands above! 🚀
