# SakuraSpeak 🌸 - Japanese Learning Platform

A modern, zen-inspired vocabulary learning tool built with Vanilla JS, HTML, and CSS.

## 🚀 How to Run
Because this project uses **ES Modules** (`import`/`export`), it **cannot** be run by simply double-clicking `index.html` due to browser security restrictions (CORS). You must run it via a local server.

### Option 1: Python (Recommended)
You likely already have Python installed.
1. Open your terminal/command prompt.
2. Navigate to the project folder:
   ```bash
   cd c:/Users/DEII/Downloads/japanese
   ```
3. Start a simple HTTP server:
   ```bash
   python -m http.server
   ```
4. Open your browser and go to: `http://localhost:8000`

### Option 2: VS Code Live Server
If you use VS Code:
1. Install the **Live Server** extension.
2. Right-click `index.html` and select **"Open with Live Server"**.

## 🎨 Features
- **Flashcard Mode**: Study Kanji, Kana, and English meanings with smooth flip animations.
- **Quiz Mode**: Test your knowledge with dynamically generated multiple-choice questions.
- **Categorized Learning**: Words grouped by topic (Greetings, Numbers, Time, JLPT N5).
- **Modern Zen Design**: Glassmorphism effects, soothing gradients, and responsive layout.

## 📂 Project Structure
- `index.html`: Main application structure.
- `style.css`: All styling, animations, and responsive design.
- `script.js`: Core logic (State, UI updates, Helper functions).
- `vocab.js`: The data source for all vocabulary words.
