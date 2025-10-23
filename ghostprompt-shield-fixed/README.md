# GhostPrompt Shield — Chrome Extension (No-Server Chat)

**What it does**
- Blocks network calls to ChatGPT/Perplexity/DeepSeek so your prompts never reach their servers.
- Shows a **local-only chat panel** that talks to your **local gateway** (or a local LLM) and stores history only on your device.

**Install**
1. Extract this zip.
2. Go to `chrome://extensions` → enable **Developer mode** → **Load unpacked** → select the folder.
3. Click the toolbar icon to open the panel.
4. In **Settings**, set `Gateway URL` (default: `http://127.0.0.1:5140/v1/chat.completions`).

**Notes**
- To get online answers privately, point Gateway to your own relay or a local model server (Ollama/LM Studio). If you relay to vendors, add local redaction there.
- Vendor pages will appear but inputs are disabled and server calls are blocked (defense-in-depth).