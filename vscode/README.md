# Jiwa

Hands-free control for your computer, from VS Code. Say **Hey Jiwa** in Hindi, English, or Hinglish. Jiwa looks at the screen and does the task.

![Jiwa](media/hero.png)

## What you can do

- Start the Jiwa desktop app from the editor.
- Run free commands with no API key: open a folder, show the desktop, scroll, or place a label.
- Connect **Gemini Live** when you want Jiwa to hear you and see the screen.
- Keep the key on this PC. A Cursor subscription is not used as the AI key.

![Dashboard](media/dashboard-dark.png)

## Install

1. Download [jiwa-0.7.0.vsix](https://github.com/engineerwaseem121-dot/jiwa/releases/latest).
2. In VS Code, open **Extensions**.
3. Choose **Install from VSIX…** and select the file.
4. Open the **Jiwa** icon in the activity bar.

If **Jiwa: Start** cannot find the app, set `jiwa.appPath` to `Jiwa.exe` or to the folder that contains Jiwa's `package.json`.

## Commands

| Command | What it does |
| --- | --- |
| **Jiwa: Start** | Opens the desktop app and the setup wizard. |
| **Jiwa: Run a free command** | Sends a local command. Nothing is sent to an AI. |
| **Jiwa: How to use it for free** | Opens the free-use guide. |

Free commands you can run:

| Command | Result |
| --- | --- |
| `label Hello` | Puts a label on the screen |
| `open downloads` | Opens Downloads |
| `open notepad` | Opens Notepad |
| `open code` | Opens Visual Studio Code |
| `show desktop` | Shows the desktop |
| `minimize window` | Minimizes the front window |
| `scroll down` | Scrolls the front window |

## Choose an AI

On **Choose your AI**:

- **Decide later** stays free. Use the commands above.
- **Keep it on this PC** downloads a 1.9 GB model once. After that, screen help stays on the computer.
- **Use an API key** is marked **Best: Gemini Live**. Paste a key from [Google AI Studio](https://aistudio.google.com/apikey) and leave the model on **Gemini 4 Live**.

![Voice](media/voice.png)

![Connections](media/connections.png)

Press **Ctrl + Space** for the floating bar.

![Floating bar](media/floating-bar.png)

## Privacy

Free commands stay on this computer. A Gemini key is stored by the desktop app and is sent only to Google while a session is running. Close private windows before you start voice or screen sharing.
