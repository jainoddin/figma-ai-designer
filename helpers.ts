/**
 * Reusable utility functions for Figma Plugin API operations
 */
export const Helpers = {
  // --- LAYOUT & CONSTRAINTS ---
  addAutoLayout(node: SceneNode, direction: 'HORIZONTAL' | 'VERTICAL' = 'VERTICAL') {
    let targetNode: any = node;

    if (!('layoutMode' in node)) {
      const parent = node.parent;
      if (!parent) return;

      const frame = figma.createFrame();
      frame.x = node.x;
      frame.y = node.y;
      frame.name = "Auto Layout Frame";
      frame.fills = []; // Transparent background

      parent.appendChild(frame);
      frame.appendChild(node);

      node.x = 0;
      node.y = 0;
      targetNode = frame;

      // Update Figma selection to the new frame
      const currentSelection = [...figma.currentPage.selection];
      const index = currentSelection.indexOf(node);
      if (index > -1) {
        currentSelection[index] = frame;
        figma.currentPage.selection = currentSelection;
      }
    }

    if ('layoutMode' in targetNode) {
      targetNode.layoutMode = direction;
      targetNode.primaryAxisSizingMode = 'AUTO';
      targetNode.counterAxisSizingMode = 'AUTO';
      targetNode.paddingLeft = 16;
      targetNode.paddingRight = 16;
      targetNode.paddingTop = 16;
      targetNode.paddingBottom = 16;
      targetNode.itemSpacing = 12;
    }
  },

  addPadding(node: SceneNode, padding: number = 24) {
    if ('layoutMode' in node && node.layoutMode !== 'NONE') {
      node.paddingLeft = padding;
      node.paddingRight = padding;
      node.paddingTop = padding;
      node.paddingBottom = padding;
    }
  },

  centerAlign(node: SceneNode) {
    if ('layoutMode' in node && node.layoutMode !== 'NONE') {
      node.primaryAxisAlignItems = 'CENTER';
      node.counterAxisAlignItems = 'CENTER';
    }
  },

  groupNodes(nodes: readonly SceneNode[]): GroupNode | null {
    if (nodes.length === 0) return null;
    const parent = nodes[0].parent;
    if (!parent) return null;

    const group = figma.group(nodes, parent);
    group.name = "Grouped Elements"; // Better naming

    figma.currentPage.selection = [group];
    return group;
  },

  // --- STYLING ---
  setBackgroundColor(node: SceneNode, hex: string) {
    if ('fills' in node) {
      const rgb = this.hexToRgb(hex);
      if (rgb) node.fills = [{ type: 'SOLID', color: rgb }];
    }
  },

  setTextColor(node: SceneNode, hex: string) {
    if (node.type === 'TEXT') {
      const rgb = this.hexToRgb(hex);
      if (rgb) node.fills = [{ type: 'SOLID', color: rgb }];
    }
  },

  addBorder(node: SceneNode, hex: string = "#000000", weight: number = 1) {
    if ('strokes' in node) {
      const rgb = this.hexToRgb(hex);
      if (rgb) {
        node.strokes = [{ type: 'SOLID', color: rgb }];
        node.strokeWeight = weight;
      }
    }
  },

  removeBorder(node: SceneNode) {
    if ('strokes' in node) {
      node.strokes = [];
      node.strokeWeight = 0;
    }
  },

  addCustomBorder(node: SceneNode, top: number, right: number, bottom: number, left: number, hex: string) {
    if ('strokes' in node) {
      const rgb = this.hexToRgb(hex);
      if (rgb) node.strokes = [{ type: 'SOLID', color: rgb }];

      // We must explicitly cast to GeometryMixin to bypass type errors on these properties
      // if they exist (which they do on Frame, Rectangle, etc. in modern API)
      if ('strokeTopWeight' in node) {
        (node as any).strokeTopWeight = top;
        (node as any).strokeRightWeight = right;
        (node as any).strokeBottomWeight = bottom;
        (node as any).strokeLeftWeight = left;
      } else {
        // Fallback for older api or nodes without individual weights
        node.strokeWeight = Math.max(top, right, bottom, left) || 1;
      }
    }
  },

  applyGradient(node: SceneNode, style: string = 'horizontal', hex1: string = '#3B82F6', hex2: string = '#9333EA') {
    if (!('fills' in node)) return;

    const rgb1 = this.hexToRgb(hex1) || { r: 0, g: 0, b: 0 };
    const rgb2 = this.hexToRgb(hex2) || { r: 1, g: 1, b: 1 };

    let paintType: 'GRADIENT_LINEAR' | 'GRADIENT_RADIAL' | 'GRADIENT_ANGULAR' | 'GRADIENT_DIAMOND' = 'GRADIENT_LINEAR';
    let transform: Transform = [[1, 0, 0], [0, 1, 0]]; // default horizontal

    switch (style) {
      case 'horizontal':
        paintType = 'GRADIENT_LINEAR';
        transform = [[1, 0, 0], [0, 1, 0]];
        break;
      case 'vertical':
        paintType = 'GRADIENT_LINEAR';
        transform = [[0, -1, 1], [1, 0, 0]]; // 90 degree rotation
        break;
      case 'diagonal':
        paintType = 'GRADIENT_LINEAR';
        transform = [[0.7071, -0.7071, 0.5], [0.7071, 0.7071, -0.5]]; // 45 degree
        break;
      case 'radial':
        paintType = 'GRADIENT_RADIAL';
        transform = [[1, 0, 0], [0, 1, 0]];
        break;
      case 'angular':
        paintType = 'GRADIENT_ANGULAR';
        transform = [[1, 0, 0], [0, 1, 0]];
        break;
    }

    const gradient: GradientPaint = {
      type: paintType,
      gradientTransform: transform,
      gradientStops: [
        { position: 0, color: { r: rgb1.r, g: rgb1.g, b: rgb1.b, a: 1 } },
        { position: 1, color: { r: rgb2.r, g: rgb2.g, b: rgb2.b, a: 1 } }
      ]
    };
    node.fills = [gradient];
  },

  addShadow(node: SceneNode, blur: number = 12, yOffset: number = 4) {
    if ('effects' in node) {
      const dropshadow: DropShadowEffect = {
        type: 'DROP_SHADOW',
        color: { r: 0, g: 0, b: 0, a: 0.15 },
        offset: { x: 0, y: yOffset },
        radius: blur,
        visible: true,
        blendMode: 'NORMAL'
      };
      // Keep existing effects and append new one
      node.effects = [...node.effects, dropshadow];
    }
  },

  roundCorners(node: SceneNode, radius: number = 12) {
    if ('cornerRadius' in node && node.cornerRadius !== figma.mixed) {
      (node as any).cornerRadius = radius;
    }
  },

  // --- COMPONENT CREATION ---
  createCard(): FrameNode {
    const frame = figma.createFrame();
    frame.name = "Card Component";
    frame.resize(320, 240);
    this.setBackgroundColor(frame, "#FFFFFF");
    this.roundCorners(frame, 16);
    this.addShadow(frame);
    this.addAutoLayout(frame, 'VERTICAL');
    return frame;
  },

  createButton(): FrameNode {
    const frame = figma.createFrame();
    frame.name = "Button";
    this.addAutoLayout(frame, 'HORIZONTAL');
    this.addPadding(frame, 12);
    this.centerAlign(frame);
    this.setBackgroundColor(frame, "#3B82F6");
    this.roundCorners(frame, 8);

    // We would add text here if fonts were loaded, but font loading is async.
    // For a robust implementation, we return the frame.
    return frame;
  },

  createRectangle(width: number = 200, height: number = 200, name: string = "Rectangle"): RectangleNode {
    const rect = figma.createRectangle();
    rect.name = name;
    rect.resize(width, height);
    this.setBackgroundColor(rect, "#D9D9D9");
    return rect;
  },

  async createText(content: string = "Text", size: number = 16, weight: string = "Regular", family: string = "Inter"): Promise<TextNode> {
    const text = figma.createText();

    // Load font before applying properties
    const fontName: FontName = { family: family, style: weight };

    try {
      await figma.loadFontAsync(fontName);
      text.fontName = fontName;
    } catch (e) {
      // Fallback if font isn't available
      await figma.loadFontAsync({ family: "Inter", style: "Regular" });
      text.fontName = { family: "Inter", style: "Regular" };
    }

    text.characters = content;
    text.fontSize = size;
    text.textAutoResize = 'WIDTH_AND_HEIGHT'; // Auto adjust width and height
    text.autoRename = true; // Let Figma auto-rename based on content

    return text;
  },

  async createInput(placeholder: string = "Placeholder"): Promise<FrameNode> {
    const input = figma.createFrame();
    input.name = "Input Field";
    input.layoutMode = 'HORIZONTAL';
    input.paddingLeft = 16; input.paddingRight = 16; input.paddingTop = 12; input.paddingBottom = 12;
    this.setBackgroundColor(input, "#F9FAFB");
    this.addCustomBorder(input, 1, 1, 1, 1, "#D1D5DB");
    this.roundCorners(input, 8);

    if ('layoutAlign' in input) input.layoutAlign = 'STRETCH';

    const text = await this.createText(placeholder, 14, "Regular");
    this.setTextColor(text, "#9CA3AF");
    input.appendChild(text);
    return input;
  },

  async createLoginScreen(): Promise<FrameNode> {
    const frame = figma.createFrame();
    frame.name = "Login Screen";
    frame.resize(375, 812); // iPhone X dimensions
    this.setBackgroundColor(frame, "#F3F4F6");

    frame.layoutMode = 'VERTICAL';
    frame.primaryAxisAlignItems = 'CENTER';
    frame.counterAxisAlignItems = 'CENTER';
    frame.itemSpacing = 24;

    const title = await this.createText("Welcome Back", 28, "Bold");
    frame.appendChild(title);

    const card = figma.createFrame();
    card.name = "Login Form";
    card.layoutMode = 'VERTICAL';
    card.itemSpacing = 16;
    card.paddingLeft = 24; card.paddingRight = 24; card.paddingTop = 32; card.paddingBottom = 32;
    this.setBackgroundColor(card, "#FFFFFF");
    this.roundCorners(card, 16);
    this.addShadow(card, 12, 4);

    const emailInput = await this.createInput("Email Address");
    const passInput = await this.createInput("Password");

    const btn = this.createButton();
    const btnText = await this.createText("Login", 16, "Bold");
    this.setTextColor(btnText, "#FFFFFF");
    btn.appendChild(btnText);

    if ('layoutAlign' in btn) btn.layoutAlign = 'STRETCH';
    if ('layoutAlign' in emailInput) emailInput.layoutAlign = 'STRETCH';
    if ('layoutAlign' in passInput) passInput.layoutAlign = 'STRETCH';

    card.appendChild(emailInput);
    card.appendChild(passInput);
    card.appendChild(btn);
    frame.appendChild(card);

    return frame;
  },

  // --- THEMES & TRANSFORMATIONS ---
  applyGlassmorphism(node: SceneNode) {
    if ('fills' in node) {
      const fill: SolidPaint = { type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity: 0.2 };
      node.fills = [fill];
    }
    if ('effects' in node) {
      const blur: any = { type: 'BACKGROUND_BLUR', radius: 20, visible: true };
      const shadow: DropShadowEffect = {
        type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.1 }, offset: { x: 0, y: 4 }, radius: 24, visible: true, blendMode: 'NORMAL'
      };
      node.effects = [blur, shadow];
    }
    this.addBorder(node, "#FFFFFF", 1);
  },

  applyRobloxUI(node: SceneNode) {
    this.setBackgroundColor(node, "#232527");
    this.roundCorners(node, 8);
    this.addBorder(node, "#111213", 2);
    this.addShadow(node, 0, 4); // Hard shadow for game UI
  },

  makeResponsive(node: SceneNode) {
    if ('layoutMode' in node) {
      node.layoutMode = 'VERTICAL';
      node.primaryAxisSizingMode = 'AUTO';
      node.counterAxisSizingMode = 'FIXED';
      node.layoutWrap = 'WRAP';
    }
  },

  // --- UTILITIES ---
  hexToRgb(hex: string): RGB | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16) / 255,
      g: parseInt(result[2], 16) / 255,
      b: parseInt(result[3], 16) / 255
    } : null;
  }
};
