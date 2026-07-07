"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __async = (__this, __arguments, generator) => {
    return new Promise((resolve, reject) => {
      var fulfilled = (value) => {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      };
      var rejected = (value) => {
        try {
          step(generator.throw(value));
        } catch (e) {
          reject(e);
        }
      };
      var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
      step((generator = generator.apply(__this, __arguments)).next());
    });
  };

  // ui.ts
  var require_ui = __commonJS({
    "ui.ts"(exports) {
      var chatHistory = document.getElementById("chat-history");
      var chatInput = document.getElementById("chat-input");
      var sendBtn = document.getElementById("send-btn");
      var quickActionBtns = document.querySelectorAll(".action-btn");
      var geminiApiKey = "";
      var settingsBtn = document.getElementById("settings-btn");
      var settingsPanel = document.getElementById("settings-panel");
      var saveApiKeyBtn = document.getElementById("save-api-key-btn");
      var apiKeyInput = document.getElementById("api-key-input");
      if (apiKeyInput) apiKeyInput.value = geminiApiKey;
      settingsBtn == null ? void 0 : settingsBtn.addEventListener("click", () => {
        if (settingsPanel) settingsPanel.style.display = settingsPanel.style.display === "none" ? "block" : "none";
      });
      saveApiKeyBtn == null ? void 0 : saveApiKeyBtn.addEventListener("click", () => {
        geminiApiKey = apiKeyInput.value;
        if (settingsPanel) settingsPanel.style.display = "none";
        appendMessage("API Key saved successfully for this session!", "system");
      });
      function appendMessage(text, sender) {
        if (!chatHistory) return;
        const msgDiv = document.createElement("div");
        msgDiv.className = `message ${sender}-message`;
        const bubbleDiv = document.createElement("div");
        bubbleDiv.className = "message-bubble";
        bubbleDiv.textContent = text;
        msgDiv.appendChild(bubbleDiv);
        chatHistory.appendChild(msgDiv);
        chatHistory.scrollTop = chatHistory.scrollHeight;
      }
      function sendCommand(command) {
        if (!command.trim()) return;
        appendMessage(command, "user");
        parent.postMessage({ pluginMessage: { type: "chat-command", text: command } }, "*");
      }
      sendBtn == null ? void 0 : sendBtn.addEventListener("click", () => {
        sendCommand(chatInput.value);
        chatInput.value = "";
      });
      chatInput == null ? void 0 : chatInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          sendCommand(chatInput.value);
          chatInput.value = "";
        }
      });
      quickActionBtns.forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const target = e.target;
          const command = target.dataset.command;
          if (command) {
            sendCommand(command);
          }
        });
      });
      var colorPicker = document.getElementById("color-picker-input");
      colorPicker == null ? void 0 : colorPicker.addEventListener("input", (e) => {
        const hex = e.target.value;
        sendCommand(`Change background color to ${hex}`);
      });
      var toggleBorderBtn = document.getElementById("toggle-border-btn");
      var borderPanel = document.getElementById("border-panel");
      var applyBorderBtn = document.getElementById("apply-border-btn");
      toggleBorderBtn == null ? void 0 : toggleBorderBtn.addEventListener("click", (e) => {
        if (borderPanel) {
          borderPanel.style.display = borderPanel.style.display === "none" ? "block" : "none";
        }
      });
      applyBorderBtn == null ? void 0 : applyBorderBtn.addEventListener("click", () => {
        const t = document.getElementById("border-t").value || "0";
        const r = document.getElementById("border-r").value || "0";
        const b = document.getElementById("border-b").value || "0";
        const l = document.getElementById("border-l").value || "0";
        sendCommand(`Add custom border ${t} ${r} ${b} ${l}`);
        if (borderPanel) borderPanel.style.display = "none";
      });
      var toggleRectBtn = document.getElementById("toggle-rect-btn");
      var rectPanel = document.getElementById("rect-panel");
      var applyRectBtn = document.getElementById("apply-rect-btn");
      toggleRectBtn == null ? void 0 : toggleRectBtn.addEventListener("click", (e) => {
        if (rectPanel) {
          rectPanel.style.display = rectPanel.style.display === "none" ? "block" : "none";
        }
      });
      applyRectBtn == null ? void 0 : applyRectBtn.addEventListener("click", () => {
        const w = document.getElementById("rect-w").value || "100";
        const h = document.getElementById("rect-h").value || "100";
        const n = document.getElementById("rect-n").value || "Rectangle";
        sendCommand(`Create custom rectangle ${w}x${h} named ${n}`);
        if (rectPanel) rectPanel.style.display = "none";
      });
      var toggleTextBtn = document.getElementById("toggle-text-btn");
      var textPanel = document.getElementById("text-panel");
      var applyTextBtn = document.getElementById("apply-text-btn");
      toggleTextBtn == null ? void 0 : toggleTextBtn.addEventListener("click", (e) => {
        if (textPanel) {
          textPanel.style.display = textPanel.style.display === "none" ? "block" : "none";
        }
      });
      applyTextBtn == null ? void 0 : applyTextBtn.addEventListener("click", () => {
        const content = document.getElementById("text-content").value || "Text";
        const size = document.getElementById("text-size").value || "16";
        const weight = document.getElementById("text-weight").value || "Regular";
        const family = document.getElementById("text-family").value || "Inter";
        sendCommand(`Create custom text ${size} ${weight} ${family} ${content}`);
        if (textPanel) textPanel.style.display = "none";
      });
      var toggleGradBtn = document.getElementById("toggle-grad-btn");
      var gradPanel = document.getElementById("grad-panel");
      var applyGradBtn = document.getElementById("apply-grad-btn");
      toggleGradBtn == null ? void 0 : toggleGradBtn.addEventListener("click", (e) => {
        if (gradPanel) {
          gradPanel.style.display = gradPanel.style.display === "none" ? "block" : "none";
        }
      });
      applyGradBtn == null ? void 0 : applyGradBtn.addEventListener("click", () => {
        const c1 = document.getElementById("grad-color1").value || "#3b82f6";
        const c2 = document.getElementById("grad-color2").value || "#9333ea";
        const style = document.getElementById("grad-style").value || "horizontal";
        sendCommand(`Apply custom gradient ${style} ${c1} ${c2}`);
        if (gradPanel) gradPanel.style.display = "none";
      });
      var imageUpload = document.getElementById("image-upload");
      imageUpload == null ? void 0 : imageUpload.addEventListener("change", (e) => __async(null, null, function* () {
        var _a;
        const file = (_a = e.target.files) == null ? void 0 : _a[0];
        if (file) {
          appendMessage(`Uploaded image: ${file.name}`, "user");
          if (!geminiApiKey) {
            appendMessage(`Please set your Gemini API Key in Settings (\u2699\uFE0F) first!`, "system");
            return;
          }
          appendMessage(`Analyzing image using Gemini Vision AI... \u23F3`, "system");
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => __async(null, null, function* () {
            const base64String = reader.result.split(",")[1];
            try {
              const response = yield fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  contents: [{
                    parts: [
                      { text: "You are an expert UI/UX designer. Analyze the uploaded image and generate a structured JSON representation of the UI elements. ONLY output a raw JSON array. Each object in the array must have: type ('frame', 'text', 'button', 'input', 'rectangle', 'image'), x (number), y (number), width (number), height (number), backgroundColor (hex string like '#ffffff', use empty string if none), color (hex string for text), content (string for text/button/input), fontSize (number), cornerRadius (number). Do not use markdown formatting. Return just the JSON array." },
                      { inline_data: { mime_type: file.type, data: base64String } }
                    ]
                  }]
                })
              });
              const data = yield response.json();
              if (data.error) {
                appendMessage(`API Error: ${data.error.message}`, "system");
                return;
              }
              let jsonText = data.candidates[0].content.parts[0].text;
              jsonText = jsonText.replace(/```json/g, "").replace(/```/g, "").trim();
              const parsedUI = JSON.parse(jsonText);
              appendMessage(`Design analysis complete! Generating in Figma... \u2728`, "system");
              parent.postMessage({ pluginMessage: { type: "generate_ui_from_json", json: parsedUI } }, "*");
            } catch (err) {
              appendMessage(`Failed to parse AI response: ${err.message}`, "system");
            }
            imageUpload.value = "";
          });
        }
      }));
      window.onmessage = (event) => {
        const msg = event.data.pluginMessage;
        if (!msg) return;
        if (msg.type === "bot-response") {
          appendMessage(msg.text, "system");
        }
      };
    }
  });
  require_ui();
})();
