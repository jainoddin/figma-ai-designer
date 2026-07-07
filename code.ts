import { AIService } from './AIService';
import { Helpers } from './helpers';

// Initialize Plugin UI
figma.showUI(__html__, { width: 340, height: 540, themeColors: true });

// Initialize AI Service
const aiService = new AIService();

// Listen for messages from UI
figma.ui.onmessage = async (msg: any) => {
  if (msg.type === 'generate_ui_from_json') {
    try {
      const elements = msg.json;
      const parentFrame = figma.createFrame();
      parentFrame.name = "AI Generated UI";
      
      // Find min x and y to set parent frame size
      let minX = Infinity, minY = Infinity, maxX = 0, maxY = 0;
      
      for (const el of elements) {
         if (el.x < minX) minX = el.x;
         if (el.y < minY) minY = el.y;
         if (el.x + el.width > maxX) maxX = el.x + el.width;
         if (el.y + el.height > maxY) maxY = el.y + el.height;
      }
      
      parentFrame.resize(Math.max(375, maxX - minX + 40), Math.max(812, maxY - minY + 40));
      Helpers.setBackgroundColor(parentFrame, "#F3F4F6");
      
      // Create elements
      for (const el of elements) {
         let node: SceneNode | null = null;
         
         if (el.type === 'text') {
           node = await Helpers.createText(el.content || "Text", el.fontSize || 16, "Regular");
           if (el.color) Helpers.setTextColor(node, el.color);
         } 
         else if (el.type === 'button') {
           node = Helpers.createButton();
           const btnText = await Helpers.createText(el.content || "Button", el.fontSize || 16, "Bold");
           Helpers.setTextColor(btnText, el.color || "#FFFFFF");
           if ('appendChild' in node) (node as any).appendChild(btnText);
           if (el.backgroundColor) Helpers.setBackgroundColor(node, el.backgroundColor);
         }
         else if (el.type === 'input') {
           node = await Helpers.createInput(el.content || "Placeholder");
         }
         else {
           node = figma.createRectangle();
           if (el.type === 'image') node.name = "Image Placeholder";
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
           
           if (node.type !== 'TEXT') {
             node.resize(Math.max(10, el.width || 100), Math.max(10, el.height || 40));
           }
           
           if ('cornerRadius' in node && el.cornerRadius) {
             Helpers.roundCorners(node, el.cornerRadius);
           }
           
           parentFrame.appendChild(node);
         }
      }
      
      parentFrame.x = figma.viewport.center.x - (parentFrame.width / 2);
      parentFrame.y = figma.viewport.center.y - (parentFrame.height / 2);
      
      figma.currentPage.appendChild(parentFrame);
      figma.currentPage.selection = [parentFrame];
      figma.ui.postMessage({ type: 'bot-response', text: `Successfully generated UI from image using Gemini AI!` });
    } catch (err) {
      console.error(err);
      figma.ui.postMessage({ type: 'bot-response', text: "Error parsing the AI generated JSON design." });
    }
    return;
  }

  if (msg.type === 'chat-command') {
    const command = msg.text;
    const selection = figma.currentPage.selection;
    
    // Parse intent
    const { intent, params } = await aiService.parseCommand(command);

    if (intent === 'unknown') {
      figma.ui.postMessage({ type: 'bot-response', text: "I couldn't understand that command. Try something like 'Add Auto Layout' or 'Create a card'." });
      return;
    }

    // Commands that create new nodes don't need a selection
    const creationIntents = ['create_card', 'create_button', 'create_input', 'create_login', 'create_dashboard', 'create_sidebar', 'create_navbar', 'create_rectangle', 'create_custom_rectangle', 'create_custom_text', 'generate_ui_from_image'];
    
    if (selection.length === 0 && !creationIntents.includes(intent)) {
      figma.ui.postMessage({ type: 'bot-response', text: "Please select a layer first to modify it." });
      return;
    }

    try {
      // Handle creation commands
      if (creationIntents.includes(intent)) {
        let newNode: SceneNode | null = null;
        
        switch(intent) {
          case 'create_card':
            newNode = Helpers.createCard();
            break;
          case 'create_button':
            newNode = Helpers.createButton();
            break;
          case 'create_rectangle':
            newNode = Helpers.createRectangle();
            break;
          case 'create_custom_rectangle':
            newNode = Helpers.createRectangle(params?.width, params?.height, params?.name);
            break;
          case 'create_custom_text':
            newNode = await Helpers.createText(params?.content, params?.size, params?.weight, params?.family);
            break;
          case 'generate_ui_from_image':
            newNode = await Helpers.createLoginScreen();
            break;
          // Generic placeholder for other robust creations
          default:
            newNode = figma.createFrame();
            newNode.name = intent.replace('create_', '').toUpperCase();
            newNode.resize(400, 300);
            Helpers.setBackgroundColor(newNode, "#F1F5F9");
            Helpers.roundCorners(newNode, 8);
            Helpers.addAutoLayout(newNode, 'VERTICAL');
            break;
        }

        if (newNode) {
          figma.currentPage.appendChild(newNode);
          
          // Place the newly created object exactly at the center of the user's screen (viewport)
          newNode.x = figma.viewport.center.x - (newNode.width / 2);
          newNode.y = figma.viewport.center.y - (newNode.height / 2);
          
          figma.currentPage.selection = [newNode];
          figma.ui.postMessage({ type: 'bot-response', text: `Created ${intent.replace('create_', '').replace('_', ' ')}!` });
        }
        return;
      }

      if (intent === 'group_nodes') {
        Helpers.groupNodes(selection);
        figma.ui.postMessage({ type: 'bot-response', text: `Successfully grouped the selected items!` });
        return;
      }

      // Handle modification commands on existing selection
      for (const node of selection) {
        switch (intent) {
          case 'auto_layout':
            Helpers.addAutoLayout(node);
            break;
          case 'add_border':
            Helpers.addBorder(node, '#94A3B8', 1);
            break;
          case 'add_custom_border':
            if (params) Helpers.addCustomBorder(node, params.top, params.right, params.bottom, params.left, '#94A3B8');
            break;
          case 'remove_border':
            Helpers.removeBorder(node);
            break;
          case 'add_shadow':
            Helpers.addShadow(node);
            break;
          case 'add_padding':
            Helpers.addPadding(node, 24);
            break;
          case 'change_bg_color':
            Helpers.setBackgroundColor(node, params?.color || '#3B82F6');
            break;
          case 'change_text_color':
            Helpers.setTextColor(node, params?.color || '#FFFFFF');
            break;
          case 'round_corners':
            Helpers.roundCorners(node, 16);
            break;
          case 'center_align':
            Helpers.centerAlign(node);
            break;
          case 'make_responsive':
            Helpers.makeResponsive(node);
            break;
          case 'convert_roblox':
            Helpers.applyRobloxUI(node);
            break;
          case 'apply_glassmorphism':
            Helpers.applyGlassmorphism(node);
            break;
          case 'apply_gradient':
            Helpers.applyGradient(node);
            break;
          case 'apply_custom_gradient':
            Helpers.applyGradient(node, params?.style, params?.color1, params?.color2);
            break;
          case 'apply_material':
            Helpers.setBackgroundColor(node, '#FFFFFF');
            Helpers.addShadow(node, 4, 2);
            Helpers.roundCorners(node, 4);
            break;
          case 'rename_node':
            node.name = params?.name || node.name;
            break;
        }
      }

      figma.ui.postMessage({ type: 'bot-response', text: `Successfully applied: ${command}` });
    } catch (err) {
      console.error(err);
      figma.ui.postMessage({ type: 'bot-response', text: "Oops! Something went wrong applying that design." });
    }
  }
};
