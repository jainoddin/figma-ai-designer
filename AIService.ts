/**
 * AIService handles future integrations with AI Providers like Groq, OpenAI.
 * Currently provides robust natural language intent parsing.
 */
export class AIService {
  private apiKey: string | null = null;
  private provider: 'groq' | 'openai' = 'groq';

  constructor() {}

  public setApiKey(key: string) {
    this.apiKey = key;
  }

  public setProvider(provider: 'groq' | 'openai') {
    this.provider = provider;
  }

  /**
   * Processes the natural language command and extracts intent & parameters.
   * Future: Connect to LLM API to return structured JSON.
   */
  public async parseCommand(command: string): Promise<{ intent: string, params?: any }> {
    const text = command.toLowerCase();

    // Map common phrases to actions
    if (text.includes('auto layout')) return { intent: 'auto_layout' };
    if (text.includes('remove border')) return { intent: 'remove_border' };
    if (text.includes('border')) return { intent: 'add_border' };
    if (text.includes('shadow')) return { intent: 'add_shadow' };
    if (text.includes('padding') || text.includes('spacing')) return { intent: 'add_padding' };
    if (text.includes('background') || text.includes('color')) return { intent: 'change_bg_color', params: { color: '#3B82F6' } };
    if (text.includes('text color')) return { intent: 'change_text_color', params: { color: '#FFFFFF' } };
    if (text.includes('round corners') || text.includes('radius')) return { intent: 'round_corners' };
    if (text.includes('center align')) return { intent: 'center_align' };
    
    // Creation commands
    if (text.includes('card')) return { intent: 'create_card' };
    if (text.includes('button')) return { intent: 'create_button' };
    if (text.includes('input')) return { intent: 'create_input' };
    if (text.includes('login screen')) return { intent: 'create_login' };
    if (text.includes('dashboard')) return { intent: 'create_dashboard' };
    if (text.includes('sidebar')) return { intent: 'create_sidebar' };
    if (text.includes('navigation bar') || text.includes('navbar')) return { intent: 'create_navbar' };
    if (text.includes('rectangle')) return { intent: 'create_rectangle' };
    if (text.includes('group')) return { intent: 'group_nodes' };

    if (text.includes('change background color to')) {
      const colorMatch = text.match(/#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})/);
      return { intent: 'change_bg_color', params: { color: colorMatch ? colorMatch[0] : '#3B82F6' } };
    }
    
    if (text.includes('add custom border')) {
      const parts = text.split(' ');
      const l = parts.pop();
      const b = parts.pop();
      const r = parts.pop();
      const t = parts.pop();
      return { intent: 'add_custom_border', params: { top: Number(t), right: Number(r), bottom: Number(b), left: Number(l) } };
    }

    if (text.includes('rename to') || text.includes('name as')) {
      const regex = /(rename to|name as)\s+(.*)/i;
      const match = command.match(regex);
      if (match && match[2]) {
        return { intent: 'rename_node', params: { name: match[2].trim() } };
      }
    }

    if (text.includes('create custom rectangle')) {
      const regex = /create custom rectangle (\d+)x(\d+) named (.*)/i;
      const match = command.match(regex);
      if (match) {
        return { intent: 'create_custom_rectangle', params: { width: Number(match[1]), height: Number(match[2]), name: match[3].trim() } };
      }
      return { intent: 'create_custom_rectangle', params: { width: 100, height: 100, name: 'Rectangle' } };
    }

    if (text.includes('create custom text')) {
      // Use original command to preserve casing for text content
      const parts = command.replace(/create custom text/i, '').trim().split(' ');
      const size = parts.shift() || '16';
      const weight = parts.shift() || 'Regular';
      const family = parts.shift() || 'Inter';
      const content = parts.join(' ') || 'Text';
      return { intent: 'create_custom_text', params: { size: Number(size), weight, family, content } };
    }

    if (text.includes('apply custom gradient')) {
      const parts = text.split(' ');
      const color2 = parts.pop();
      const color1 = parts.pop();
      const style = parts.pop();
      return { intent: 'apply_custom_gradient', params: { style, color1, color2 } };
    }

    if (text.includes('generate ui from image')) {
      return { intent: 'generate_ui_from_image' };
    }

    if (text.includes('gradient')) return { intent: 'apply_gradient' };

    // Transformation commands
    if (text.includes('responsive')) return { intent: 'make_responsive' };
    if (text.includes('roblox')) return { intent: 'convert_roblox' };
    if (text.includes('improve') || text.includes('modernize')) return { intent: 'improve_ui' };
    if (text.includes('material')) return { intent: 'apply_material' };
    if (text.includes('glassmorphism')) return { intent: 'apply_glassmorphism' };
    if (text.includes('neumorphism')) return { intent: 'apply_neumorphism' };
    
    return { intent: 'unknown', params: { text } };
  }
}
