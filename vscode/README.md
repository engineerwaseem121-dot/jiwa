# Jiwa for VS Code

Control a few desktop actions from the editor without an API key, and start the Jiwa app when you want Gemini Live.

## Commands

- **Jiwa: Start** opens the desktop app.
- **Jiwa: Run a free command** sends `label Hello`, `open downloads`, `show desktop`, and the other free commands to the running app.
- **Jiwa: How to use it for free** opens the free-use guide.

Set `jiwa.appPath` to `Jiwa.exe` or to the folder that contains Jiwa's `package.json` if Start cannot find the app.

Free commands stay on this computer. They do not use a Cursor subscription. For live voice, start Jiwa, choose **Use an API key**, and keep **Gemini 4 Live**.
