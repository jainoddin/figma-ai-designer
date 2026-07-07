// ui.ts
// Handles the frontend UI logic for the Figma Plugin chat interface

const chatHistory = document.getElementById('chat-history');
const chatInput = document.getElementById('chat-input') as HTMLInputElement;
const sendBtn = document.getElementById('send-btn');
const quickActionBtns = document.querySelectorAll('.action-btn');

let geminiApiKey = ""; // Needs to be provided by user in Settings

// Settings Logic
const settingsBtn = document.getElementById('settings-btn');
const settingsPanel = document.getElementById('settings-panel');
const saveApiKeyBtn = document.getElementById('save-api-key-btn');
const apiKeyInput = document.getElementById('api-key-input') as HTMLInputElement;

if (apiKeyInput) apiKeyInput.value = geminiApiKey;

settingsBtn?.addEventListener('click', () => {
  if (settingsPanel) settingsPanel.style.display = settingsPanel.style.display === 'none' ? 'block' : 'none';
});

saveApiKeyBtn?.addEventListener('click', () => {
  geminiApiKey = apiKeyInput.value;
  if (settingsPanel) settingsPanel.style.display = 'none';
  appendMessage('API Key saved successfully for this session!', 'system');
});

function appendMessage(text: string, sender: 'user' | 'system') {
  if (!chatHistory) return;
  
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${sender}-message`;
  
  const bubbleDiv = document.createElement('div');
  bubbleDiv.className = 'message-bubble';
  bubbleDiv.textContent = text;
  
  msgDiv.appendChild(bubbleDiv);
  chatHistory.appendChild(msgDiv);
  
  // Auto-scroll to bottom
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

function sendCommand(command: string) {
  if (!command.trim()) return;
  
  appendMessage(command, 'user');
  
  // Send message to Figma plugin main thread
  parent.postMessage({ pluginMessage: { type: 'chat-command', text: command } }, '*');
}

// Event Listeners
sendBtn?.addEventListener('click', () => {
  sendCommand(chatInput.value);
  chatInput.value = '';
});

chatInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    sendCommand(chatInput.value);
    chatInput.value = '';
  }
});

quickActionBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    const target = e.target as HTMLButtonElement;
    const command = target.dataset.command;
    if (command) {
      sendCommand(command);
    }
  });
});

// Color Picker Logic
const colorPicker = document.getElementById('color-picker-input') as HTMLInputElement;
colorPicker?.addEventListener('input', (e) => {
  const hex = (e.target as HTMLInputElement).value;
  sendCommand(`Change background color to ${hex}`);
});

// Border Panel Logic
const toggleBorderBtn = document.getElementById('toggle-border-btn');
const borderPanel = document.getElementById('border-panel');
const applyBorderBtn = document.getElementById('apply-border-btn');

toggleBorderBtn?.addEventListener('click', (e) => {
  if (borderPanel) {
    borderPanel.style.display = borderPanel.style.display === 'none' ? 'block' : 'none';
  }
});

applyBorderBtn?.addEventListener('click', () => {
  const t = (document.getElementById('border-t') as HTMLInputElement).value || "0";
  const r = (document.getElementById('border-r') as HTMLInputElement).value || "0";
  const b = (document.getElementById('border-b') as HTMLInputElement).value || "0";
  const l = (document.getElementById('border-l') as HTMLInputElement).value || "0";
  
  sendCommand(`Add custom border ${t} ${r} ${b} ${l}`);
  if (borderPanel) borderPanel.style.display = 'none';
});

// Rectangle Panel Logic
const toggleRectBtn = document.getElementById('toggle-rect-btn');
const rectPanel = document.getElementById('rect-panel');
const applyRectBtn = document.getElementById('apply-rect-btn');

toggleRectBtn?.addEventListener('click', (e) => {
  if (rectPanel) {
    rectPanel.style.display = rectPanel.style.display === 'none' ? 'block' : 'none';
  }
});

applyRectBtn?.addEventListener('click', () => {
  const w = (document.getElementById('rect-w') as HTMLInputElement).value || "100";
  const h = (document.getElementById('rect-h') as HTMLInputElement).value || "100";
  const n = (document.getElementById('rect-n') as HTMLInputElement).value || "Rectangle";
  
  sendCommand(`Create custom rectangle ${w}x${h} named ${n}`);
  if (rectPanel) rectPanel.style.display = 'none';
});

// Text Panel Logic
const toggleTextBtn = document.getElementById('toggle-text-btn');
const textPanel = document.getElementById('text-panel');
const applyTextBtn = document.getElementById('apply-text-btn');

toggleTextBtn?.addEventListener('click', (e) => {
  if (textPanel) {
    textPanel.style.display = textPanel.style.display === 'none' ? 'block' : 'none';
  }
});

applyTextBtn?.addEventListener('click', () => {
  const content = (document.getElementById('text-content') as HTMLInputElement).value || "Text";
  const size = (document.getElementById('text-size') as HTMLInputElement).value || "16";
  const weight = (document.getElementById('text-weight') as HTMLSelectElement).value || "Regular";
  const family = (document.getElementById('text-family') as HTMLSelectElement).value || "Inter";
  
  sendCommand(`Create custom text ${size} ${weight} ${family} ${content}`);
  if (textPanel) textPanel.style.display = 'none';
});

// Gradient Panel Logic
const toggleGradBtn = document.getElementById('toggle-grad-btn');
const gradPanel = document.getElementById('grad-panel');
const applyGradBtn = document.getElementById('apply-grad-btn');

toggleGradBtn?.addEventListener('click', (e) => {
  if (gradPanel) {
    gradPanel.style.display = gradPanel.style.display === 'none' ? 'block' : 'none';
  }
});

applyGradBtn?.addEventListener('click', () => {
  const c1 = (document.getElementById('grad-color1') as HTMLInputElement).value || "#3b82f6";
  const c2 = (document.getElementById('grad-color2') as HTMLInputElement).value || "#9333ea";
  const style = (document.getElementById('grad-style') as HTMLSelectElement).value || "horizontal";
  
  sendCommand(`Apply custom gradient ${style} ${c1} ${c2}`);
  if (gradPanel) gradPanel.style.display = 'none';
});

// Image Upload & Gemini Vision Logic
const imageUpload = document.getElementById('image-upload') as HTMLInputElement;
imageUpload?.addEventListener('change', async (e) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) {
    appendMessage(`Uploaded image: ${file.name}`, 'user');
    
    if (!geminiApiKey) {
      appendMessage(`Please set your Gemini API Key in Settings (⚙️) first!`, 'system');
      return;
    }
    
    appendMessage(`Analyzing image using Gemini Vision AI... ⏳`, 'system');
    
    // Convert to base64
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64String = (reader.result as string).split(',')[1];
      
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: "You are an expert UI/UX designer. Analyze the uploaded image and generate a structured JSON representation of the UI elements. ONLY output a raw JSON array. Each object in the array must have: type ('frame', 'text', 'button', 'input', 'rectangle', 'image'), x (number), y (number), width (number), height (number), backgroundColor (hex string like '#ffffff', use empty string if none), color (hex string for text), content (string for text/button/input), fontSize (number), cornerRadius (number). Do not use markdown formatting. Return just the JSON array." },
                { inline_data: { mime_type: file.type, data: base64String } }
              ]
            }]
          })
        });
        
        const data = await response.json();
        
        if (data.error) {
           appendMessage(`API Error: ${data.error.message}`, 'system');
           return;
        }

        let jsonText = data.candidates[0].content.parts[0].text;
        jsonText = jsonText.replace(/```json/g, '').replace(/```/g, '').trim();
        
        const parsedUI = JSON.parse(jsonText);
        
        appendMessage(`Design analysis complete! Generating in Figma... ✨`, 'system');
        parent.postMessage({ pluginMessage: { type: 'generate_ui_from_json', json: parsedUI } }, '*');
        
      } catch (err: any) {
        appendMessage(`Failed to parse AI response: ${err.message}`, 'system');
      }
      
      // Reset input so they can upload same file again
      imageUpload.value = '';
    };
  }
});

// Listen for responses from the main plugin code
window.onmessage = (event) => {
  const msg = event.data.pluginMessage;
  if (!msg) return;

  if (msg.type === 'bot-response') {
    appendMessage(msg.text, 'system');
  }
};
