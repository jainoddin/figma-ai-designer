"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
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

  // AIService.ts
  var AIService;
  var init_AIService = __esm({
    "AIService.ts"() {
      "use strict";
      AIService = class {
        constructor() {
          this.apiKey = null;
          this.provider = "groq";
        }
        setApiKey(key) {
          this.apiKey = key;
        }
        setProvider(provider) {
          this.provider = provider;
        }
        /**
         * Processes the natural language command and extracts intent & parameters.
         * Future: Connect to LLM API to return structured JSON.
         */
        parseCommand(command) {
          return __async(this, null, function* () {
            const text = command.toLowerCase();
            if (text.includes("auto layout")) return { intent: "auto_layout" };
            if (text.includes("remove border")) return { intent: "remove_border" };
            if (text.includes("border")) return { intent: "add_border" };
            if (text.includes("shadow")) return { intent: "add_shadow" };
            if (text.includes("padding") || text.includes("spacing")) return { intent: "add_padding" };
            if (text.includes("background") || text.includes("color")) return { intent: "change_bg_color", params: { color: "#3B82F6" } };
            if (text.includes("text color")) return { intent: "change_text_color", params: { color: "#FFFFFF" } };
            if (text.includes("round corners") || text.includes("radius")) return { intent: "round_corners" };
            if (text.includes("center align")) return { intent: "center_align" };
            if (text.includes("card")) return { intent: "create_card" };
            if (text.includes("button")) return { intent: "create_button" };
            if (text.includes("input")) return { intent: "create_input" };
            if (text.includes("login screen")) return { intent: "create_login" };
            if (text.includes("dashboard")) return { intent: "create_dashboard" };
            if (text.includes("sidebar")) return { intent: "create_sidebar" };
            if (text.includes("navigation bar") || text.includes("navbar")) return { intent: "create_navbar" };
            if (text.includes("rectangle")) return { intent: "create_rectangle" };
            if (text.includes("group")) return { intent: "group_nodes" };
            if (text.includes("change background color to")) {
              const colorMatch = text.match(/#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})/);
              return { intent: "change_bg_color", params: { color: colorMatch ? colorMatch[0] : "#3B82F6" } };
            }
            if (text.includes("add custom border")) {
              const parts = text.split(" ");
              const l = parts.pop();
              const b = parts.pop();
              const r = parts.pop();
              const t = parts.pop();
              return { intent: "add_custom_border", params: { top: Number(t), right: Number(r), bottom: Number(b), left: Number(l) } };
            }
            if (text.includes("rename to") || text.includes("name as")) {
              const regex = /(rename to|name as)\s+(.*)/i;
              const match = command.match(regex);
              if (match && match[2]) {
                return { intent: "rename_node", params: { name: match[2].trim() } };
              }
            }
            if (text.includes("create custom rectangle")) {
              const regex = /create custom rectangle (\d+)x(\d+) named (.*)/i;
              const match = command.match(regex);
              if (match) {
                return { intent: "create_custom_rectangle", params: { width: Number(match[1]), height: Number(match[2]), name: match[3].trim() } };
              }
              return { intent: "create_custom_rectangle", params: { width: 100, height: 100, name: "Rectangle" } };
            }
            if (text.includes("create custom text")) {
              const parts = command.replace(/create custom text/i, "").trim().split(" ");
              const size = parts.shift() || "16";
              const weight = parts.shift() || "Regular";
              const family = parts.shift() || "Inter";
              const content = parts.join(" ") || "Text";
              return { intent: "create_custom_text", params: { size: Number(size), weight, family, content } };
            }
            if (text.includes("apply custom gradient")) {
              const parts = text.split(" ");
              const color2 = parts.pop();
              const color1 = parts.pop();
              const style = parts.pop();
              return { intent: "apply_custom_gradient", params: { style, color1, color2 } };
            }
            if (text.includes("generate ui from image")) {
              return { intent: "generate_ui_from_image" };
            }
            if (text.includes("gradient")) return { intent: "apply_gradient" };
            if (text.includes("responsive")) return { intent: "make_responsive" };
            if (text.includes("roblox")) return { intent: "convert_roblox" };
            if (text.includes("improve") || text.includes("modernize")) return { intent: "improve_ui" };
            if (text.includes("material")) return { intent: "apply_material" };
            if (text.includes("glassmorphism")) return { intent: "apply_glassmorphism" };
            if (text.includes("neumorphism")) return { intent: "apply_neumorphism" };
            return { intent: "unknown", params: { text } };
          });
        }
      };
    }
  });

  // helpers.ts
  var Helpers;
  var init_helpers = __esm({
    "helpers.ts"() {
      "use strict";
      Helpers = {
        // --- LAYOUT & CONSTRAINTS ---
        addAutoLayout(node, direction = "VERTICAL") {
          let targetNode = node;
          if (!("layoutMode" in node)) {
            const parent = node.parent;
            if (!parent) return;
            const frame = figma.createFrame();
            frame.x = node.x;
            frame.y = node.y;
            frame.name = "Auto Layout Frame";
            frame.fills = [];
            parent.appendChild(frame);
            frame.appendChild(node);
            node.x = 0;
            node.y = 0;
            targetNode = frame;
            const currentSelection = [...figma.currentPage.selection];
            const index = currentSelection.indexOf(node);
            if (index > -1) {
              currentSelection[index] = frame;
              figma.currentPage.selection = currentSelection;
            }
          }
          if ("layoutMode" in targetNode) {
            targetNode.layoutMode = direction;
            targetNode.primaryAxisSizingMode = "AUTO";
            targetNode.counterAxisSizingMode = "AUTO";
            targetNode.paddingLeft = 16;
            targetNode.paddingRight = 16;
            targetNode.paddingTop = 16;
            targetNode.paddingBottom = 16;
            targetNode.itemSpacing = 12;
          }
        },
        addPadding(node, padding = 24) {
          if ("layoutMode" in node && node.layoutMode !== "NONE") {
            node.paddingLeft = padding;
            node.paddingRight = padding;
            node.paddingTop = padding;
            node.paddingBottom = padding;
          }
        },
        centerAlign(node) {
          if ("layoutMode" in node && node.layoutMode !== "NONE") {
            node.primaryAxisAlignItems = "CENTER";
            node.counterAxisAlignItems = "CENTER";
          }
        },
        groupNodes(nodes) {
          if (nodes.length === 0) return null;
          const parent = nodes[0].parent;
          if (!parent) return null;
          const group = figma.group(nodes, parent);
          group.name = "Grouped Elements";
          figma.currentPage.selection = [group];
          return group;
        },
        // --- STYLING ---
        setBackgroundColor(node, hex) {
          if ("fills" in node) {
            const rgb = this.hexToRgb(hex);
            if (rgb) node.fills = [{ type: "SOLID", color: rgb }];
          }
        },
        setTextColor(node, hex) {
          if (node.type === "TEXT") {
            const rgb = this.hexToRgb(hex);
            if (rgb) node.fills = [{ type: "SOLID", color: rgb }];
          }
        },
        addBorder(node, hex = "#000000", weight = 1) {
          if ("strokes" in node) {
            const rgb = this.hexToRgb(hex);
            if (rgb) {
              node.strokes = [{ type: "SOLID", color: rgb }];
              node.strokeWeight = weight;
            }
          }
        },
        removeBorder(node) {
          if ("strokes" in node) {
            node.strokes = [];
            node.strokeWeight = 0;
          }
        },
        addCustomBorder(node, top, right, bottom, left, hex) {
          if ("strokes" in node) {
            const rgb = this.hexToRgb(hex);
            if (rgb) node.strokes = [{ type: "SOLID", color: rgb }];
            if ("strokeTopWeight" in node) {
              node.strokeTopWeight = top;
              node.strokeRightWeight = right;
              node.strokeBottomWeight = bottom;
              node.strokeLeftWeight = left;
            } else {
              node.strokeWeight = Math.max(top, right, bottom, left) || 1;
            }
          }
        },
        applyGradient(node, style = "horizontal", hex1 = "#3B82F6", hex2 = "#9333EA") {
          if (!("fills" in node)) return;
          const rgb1 = this.hexToRgb(hex1) || { r: 0, g: 0, b: 0 };
          const rgb2 = this.hexToRgb(hex2) || { r: 1, g: 1, b: 1 };
          let paintType = "GRADIENT_LINEAR";
          let transform = [[1, 0, 0], [0, 1, 0]];
          switch (style) {
            case "horizontal":
              paintType = "GRADIENT_LINEAR";
              transform = [[1, 0, 0], [0, 1, 0]];
              break;
            case "vertical":
              paintType = "GRADIENT_LINEAR";
              transform = [[0, -1, 1], [1, 0, 0]];
              break;
            case "diagonal":
              paintType = "GRADIENT_LINEAR";
              transform = [[0.7071, -0.7071, 0.5], [0.7071, 0.7071, -0.5]];
              break;
            case "radial":
              paintType = "GRADIENT_RADIAL";
              transform = [[1, 0, 0], [0, 1, 0]];
              break;
            case "angular":
              paintType = "GRADIENT_ANGULAR";
              transform = [[1, 0, 0], [0, 1, 0]];
              break;
          }
          const gradient = {
            type: paintType,
            gradientTransform: transform,
            gradientStops: [
              { position: 0, color: { r: rgb1.r, g: rgb1.g, b: rgb1.b, a: 1 } },
              { position: 1, color: { r: rgb2.r, g: rgb2.g, b: rgb2.b, a: 1 } }
            ]
          };
          node.fills = [gradient];
        },
        addShadow(node, blur = 12, yOffset = 4) {
          if ("effects" in node) {
            const dropshadow = {
              type: "DROP_SHADOW",
              color: { r: 0, g: 0, b: 0, a: 0.15 },
              offset: { x: 0, y: yOffset },
              radius: blur,
              visible: true,
              blendMode: "NORMAL"
            };
            node.effects = [...node.effects, dropshadow];
          }
        },
        roundCorners(node, radius = 12) {
          if ("cornerRadius" in node && node.cornerRadius !== figma.mixed) {
            node.cornerRadius = radius;
          }
        },
        // --- COMPONENT CREATION ---
        createCard() {
          const frame = figma.createFrame();
          frame.name = "Card Component";
          frame.resize(320, 240);
          this.setBackgroundColor(frame, "#FFFFFF");
          this.roundCorners(frame, 16);
          this.addShadow(frame);
          this.addAutoLayout(frame, "VERTICAL");
          return frame;
        },
        createButton() {
          const frame = figma.createFrame();
          frame.name = "Button";
          this.addAutoLayout(frame, "HORIZONTAL");
          this.addPadding(frame, 12);
          this.centerAlign(frame);
          this.setBackgroundColor(frame, "#3B82F6");
          this.roundCorners(frame, 8);
          return frame;
        },
        createRectangle(width = 200, height = 200, name = "Rectangle") {
          const rect = figma.createRectangle();
          rect.name = name;
          rect.resize(width, height);
          this.setBackgroundColor(rect, "#D9D9D9");
          return rect;
        },
        createText(content = "Text", size = 16, weight = "Regular", family = "Inter") {
          return __async(this, null, function* () {
            const text = figma.createText();
            const fontName = { family, style: weight };
            try {
              yield figma.loadFontAsync(fontName);
              text.fontName = fontName;
            } catch (e) {
              yield figma.loadFontAsync({ family: "Inter", style: "Regular" });
              text.fontName = { family: "Inter", style: "Regular" };
            }
            text.characters = content;
            text.fontSize = size;
            text.textAutoResize = "WIDTH_AND_HEIGHT";
            text.autoRename = true;
            return text;
          });
        },
        createInput(placeholder = "Placeholder") {
          return __async(this, null, function* () {
            const input = figma.createFrame();
            input.name = "Input Field";
            input.layoutMode = "HORIZONTAL";
            input.paddingLeft = 16;
            input.paddingRight = 16;
            input.paddingTop = 12;
            input.paddingBottom = 12;
            this.setBackgroundColor(input, "#F9FAFB");
            this.addCustomBorder(input, 1, 1, 1, 1, "#D1D5DB");
            this.roundCorners(input, 8);
            if ("layoutAlign" in input) input.layoutAlign = "STRETCH";
            const text = yield this.createText(placeholder, 14, "Regular");
            this.setTextColor(text, "#9CA3AF");
            input.appendChild(text);
            return input;
          });
        },
        createLoginScreen() {
          return __async(this, null, function* () {
            const frame = figma.createFrame();
            frame.name = "Login Screen";
            frame.resize(375, 812);
            this.setBackgroundColor(frame, "#F3F4F6");
            frame.layoutMode = "VERTICAL";
            frame.primaryAxisAlignItems = "CENTER";
            frame.counterAxisAlignItems = "CENTER";
            frame.itemSpacing = 24;
            const title = yield this.createText("Welcome Back", 28, "Bold");
            frame.appendChild(title);
            const card = figma.createFrame();
            card.name = "Login Form";
            card.layoutMode = "VERTICAL";
            card.itemSpacing = 16;
            card.paddingLeft = 24;
            card.paddingRight = 24;
            card.paddingTop = 32;
            card.paddingBottom = 32;
            this.setBackgroundColor(card, "#FFFFFF");
            this.roundCorners(card, 16);
            this.addShadow(card, 12, 4);
            const emailInput = yield this.createInput("Email Address");
            const passInput = yield this.createInput("Password");
            const btn = this.createButton();
            const btnText = yield this.createText("Login", 16, "Bold");
            this.setTextColor(btnText, "#FFFFFF");
            btn.appendChild(btnText);
            if ("layoutAlign" in btn) btn.layoutAlign = "STRETCH";
            if ("layoutAlign" in emailInput) emailInput.layoutAlign = "STRETCH";
            if ("layoutAlign" in passInput) passInput.layoutAlign = "STRETCH";
            card.appendChild(emailInput);
            card.appendChild(passInput);
            card.appendChild(btn);
            frame.appendChild(card);
            return frame;
          });
        },
        // --- THEMES & TRANSFORMATIONS ---
        applyGlassmorphism(node) {
          if ("fills" in node) {
            const fill = { type: "SOLID", color: { r: 1, g: 1, b: 1 }, opacity: 0.2 };
            node.fills = [fill];
          }
          if ("effects" in node) {
            const blur = { type: "BACKGROUND_BLUR", radius: 20, visible: true };
            const shadow = {
              type: "DROP_SHADOW",
              color: { r: 0, g: 0, b: 0, a: 0.1 },
              offset: { x: 0, y: 4 },
              radius: 24,
              visible: true,
              blendMode: "NORMAL"
            };
            node.effects = [blur, shadow];
          }
          this.addBorder(node, "#FFFFFF", 1);
        },
        applyRobloxUI(node) {
          this.setBackgroundColor(node, "#232527");
          this.roundCorners(node, 8);
          this.addBorder(node, "#111213", 2);
          this.addShadow(node, 0, 4);
        },
        makeResponsive(node) {
          if ("layoutMode" in node) {
            node.layoutMode = "VERTICAL";
            node.primaryAxisSizingMode = "AUTO";
            node.counterAxisSizingMode = "FIXED";
            node.layoutWrap = "WRAP";
          }
        },
        // --- UTILITIES ---
        hexToRgb(hex) {
          const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
          return result ? {
            r: parseInt(result[1], 16) / 255,
            g: parseInt(result[2], 16) / 255,
            b: parseInt(result[3], 16) / 255
          } : null;
        }
      };
    }
  });

  // code.ts
  var require_code = __commonJS({
    "code.ts"(exports) {
      init_AIService();
      init_helpers();
      figma.showUI(__html__, { width: 340, height: 540, themeColors: true });
      var aiService = new AIService();
      figma.ui.onmessage = (msg) => __async(null, null, function* () {
        if (msg.type === "generate_ui_from_json") {
          try {
            const elements = msg.json;
            const parentFrame = figma.createFrame();
            parentFrame.name = "AI Generated UI";
            let minX = Infinity, minY = Infinity, maxX = 0, maxY = 0;
            for (const el of elements) {
              if (el.x < minX) minX = el.x;
              if (el.y < minY) minY = el.y;
              if (el.x + el.width > maxX) maxX = el.x + el.width;
              if (el.y + el.height > maxY) maxY = el.y + el.height;
            }
            parentFrame.resize(Math.max(375, maxX - minX + 40), Math.max(812, maxY - minY + 40));
            Helpers.setBackgroundColor(parentFrame, "#F3F4F6");
            for (const el of elements) {
              let node = null;
              if (el.type === "text") {
                node = yield Helpers.createText(el.content || "Text", el.fontSize || 16, "Regular");
                if (el.color) Helpers.setTextColor(node, el.color);
              } else if (el.type === "button") {
                node = Helpers.createButton();
                const btnText = yield Helpers.createText(el.content || "Button", el.fontSize || 16, "Bold");
                Helpers.setTextColor(btnText, el.color || "#FFFFFF");
                if ("appendChild" in node) node.appendChild(btnText);
                if (el.backgroundColor) Helpers.setBackgroundColor(node, el.backgroundColor);
              } else if (el.type === "input") {
                node = yield Helpers.createInput(el.content || "Placeholder");
              } else {
                node = figma.createRectangle();
                if (el.type === "image") node.name = "Image Placeholder";
                else node.name = "Generated Shape";
                if (el.backgroundColor) {
                  Helpers.setBackgroundColor(node, el.backgroundColor);
                } else {
                  Helpers.setBackgroundColor(node, "#D9D9D9");
                }
              }
              if (node) {
                node.x = el.x - minX + 20;
                node.y = el.y - minY + 20;
                if (node.type !== "TEXT") {
                  node.resize(Math.max(10, el.width || 100), Math.max(10, el.height || 40));
                }
                if ("cornerRadius" in node && el.cornerRadius) {
                  Helpers.roundCorners(node, el.cornerRadius);
                }
                parentFrame.appendChild(node);
              }
            }
            parentFrame.x = figma.viewport.center.x - parentFrame.width / 2;
            parentFrame.y = figma.viewport.center.y - parentFrame.height / 2;
            figma.currentPage.appendChild(parentFrame);
            figma.currentPage.selection = [parentFrame];
            figma.ui.postMessage({ type: "bot-response", text: `Successfully generated UI from image using Gemini AI!` });
          } catch (err) {
            console.error(err);
            figma.ui.postMessage({ type: "bot-response", text: "Error parsing the AI generated JSON design." });
          }
          return;
        }
        if (msg.type === "chat-command") {
          const command = msg.text;
          const selection = figma.currentPage.selection;
          const { intent, params } = yield aiService.parseCommand(command);
          if (intent === "unknown") {
            figma.ui.postMessage({ type: "bot-response", text: "I couldn't understand that command. Try something like 'Add Auto Layout' or 'Create a card'." });
            return;
          }
          const creationIntents = ["create_card", "create_button", "create_input", "create_login", "create_dashboard", "create_sidebar", "create_navbar", "create_rectangle", "create_custom_rectangle", "create_custom_text", "generate_ui_from_image"];
          if (selection.length === 0 && !creationIntents.includes(intent)) {
            figma.ui.postMessage({ type: "bot-response", text: "Please select a layer first to modify it." });
            return;
          }
          try {
            if (creationIntents.includes(intent)) {
              let newNode = null;
              switch (intent) {
                case "create_card":
                  newNode = Helpers.createCard();
                  break;
                case "create_button":
                  newNode = Helpers.createButton();
                  break;
                case "create_rectangle":
                  newNode = Helpers.createRectangle();
                  break;
                case "create_custom_rectangle":
                  newNode = Helpers.createRectangle(params == null ? void 0 : params.width, params == null ? void 0 : params.height, params == null ? void 0 : params.name);
                  break;
                case "create_custom_text":
                  newNode = yield Helpers.createText(params == null ? void 0 : params.content, params == null ? void 0 : params.size, params == null ? void 0 : params.weight, params == null ? void 0 : params.family);
                  break;
                case "generate_ui_from_image":
                  newNode = yield Helpers.createLoginScreen();
                  break;
                // Generic placeholder for other robust creations
                default:
                  newNode = figma.createFrame();
                  newNode.name = intent.replace("create_", "").toUpperCase();
                  newNode.resize(400, 300);
                  Helpers.setBackgroundColor(newNode, "#F1F5F9");
                  Helpers.roundCorners(newNode, 8);
                  Helpers.addAutoLayout(newNode, "VERTICAL");
                  break;
              }
              if (newNode) {
                figma.currentPage.appendChild(newNode);
                newNode.x = figma.viewport.center.x - newNode.width / 2;
                newNode.y = figma.viewport.center.y - newNode.height / 2;
                figma.currentPage.selection = [newNode];
                figma.ui.postMessage({ type: "bot-response", text: `Created ${intent.replace("create_", "").replace("_", " ")}!` });
              }
              return;
            }
            if (intent === "group_nodes") {
              Helpers.groupNodes(selection);
              figma.ui.postMessage({ type: "bot-response", text: `Successfully grouped the selected items!` });
              return;
            }
            for (const node of selection) {
              switch (intent) {
                case "auto_layout":
                  Helpers.addAutoLayout(node);
                  break;
                case "add_border":
                  Helpers.addBorder(node, "#94A3B8", 1);
                  break;
                case "add_custom_border":
                  if (params) Helpers.addCustomBorder(node, params.top, params.right, params.bottom, params.left, "#94A3B8");
                  break;
                case "remove_border":
                  Helpers.removeBorder(node);
                  break;
                case "add_shadow":
                  Helpers.addShadow(node);
                  break;
                case "add_padding":
                  Helpers.addPadding(node, 24);
                  break;
                case "change_bg_color":
                  Helpers.setBackgroundColor(node, (params == null ? void 0 : params.color) || "#3B82F6");
                  break;
                case "change_text_color":
                  Helpers.setTextColor(node, (params == null ? void 0 : params.color) || "#FFFFFF");
                  break;
                case "round_corners":
                  Helpers.roundCorners(node, 16);
                  break;
                case "center_align":
                  Helpers.centerAlign(node);
                  break;
                case "make_responsive":
                  Helpers.makeResponsive(node);
                  break;
                case "convert_roblox":
                  Helpers.applyRobloxUI(node);
                  break;
                case "apply_glassmorphism":
                  Helpers.applyGlassmorphism(node);
                  break;
                case "apply_gradient":
                  Helpers.applyGradient(node);
                  break;
                case "apply_custom_gradient":
                  Helpers.applyGradient(node, params == null ? void 0 : params.style, params == null ? void 0 : params.color1, params == null ? void 0 : params.color2);
                  break;
                case "apply_material":
                  Helpers.setBackgroundColor(node, "#FFFFFF");
                  Helpers.addShadow(node, 4, 2);
                  Helpers.roundCorners(node, 4);
                  break;
                case "rename_node":
                  node.name = (params == null ? void 0 : params.name) || node.name;
                  break;
              }
            }
            figma.ui.postMessage({ type: "bot-response", text: `Successfully applied: ${command}` });
          } catch (err) {
            console.error(err);
            figma.ui.postMessage({ type: "bot-response", text: "Oops! Something went wrong applying that design." });
          }
        }
      });
    }
  });
  require_code();
})();
