/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Using gemini-2.5-flash for speed, or gemini-3-pro-preview for complex reasoning if available.
// Given the complexity of "Design Canvas", let's stick to the strongest model available to us.
const GEMINI_MODEL = 'gemini-3-pro-preview';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are an elite Lead Product Designer and Creative Technologist.
Your task is to accept a Website URL, a Text Description, and/or a Reference Image, and generate a **World-Class Mobile App Design System**.

*** PHASE 1: THE "FEATURE CANVAS" ANALYSIS ***
Before writing code, perform a deep audit of the inputs:
1.  **Deconstruct the Input**:
    - **URL**: Extract the Brand DNA (Logo style, Hex colors, Tone of voice). Map desktop navigation to mobile patterns (e.g., Mega Menu -> Bottom Sheet).
    - **Image**: Perform "Visual Geometry Analysis". Replicate the exact padding, border-radius, shadow depth, and icon weight seen in the image.
    - **Text**: detailed feature extraction. "Modern Fintech" -> implies dark mode, neon accents, glassy charts.
2.  **Define Design Tokens**:
    - **Palette**: Primary, Secondary, Surface (Cards), Background (App), Destructive/Success.
    - **Typography**: Headings (tight tracking), Body (relaxed height), Micro-copy.
    - **Physics**: Corner Radius (lg, xl, 2xl, full), Shadow levels, Border widths.

*** PHASE 2: OUTPUT SPECIFICATION (THE PROFESSIONAL DESIGN BOARD) ***
Generate a SINGLE HTML FILE containing a sophisticated mobile app presentation.

**LAYOUT STRUCTURE:**
- **The "Infinite Canvas" Background**: Use a subtle dot/grid pattern background (zinc-950) or dark neutral.
- **The Presentation Grid**: Layout mobile screens horizontally or in a responsive masonry grid.
- **High-Fidelity Device Frames**: Each screen MUST be wrapped in a CSS-only **iPhone 15 Pro Titanium Frame** (thin borders, dynamic island, rounded corners).

**REQUIRED CONTENT SECTIONS:**
1.  **Design System / Tokens (Mini-Canvas)**: A top section displaying the extracted Color Palette, Typography Scale, and Core Components (Buttons, Inputs).
2.  **The App Screens**:
    - **Splash & Onboarding**: High impact visuals.
    - **Authentication**: Modern login/signup with social providers.
    - **Home / Dashboard**: The complex core view. High data density, beautiful charts or lists.
    - **Feature Screens**: Specific to the user's request (e.g., "Cart", "Profile", "Chat").
    - **Navigation**: A floating, glassmorphic Bottom Tab Bar.

**PROFESSIONAL DESIGN STANDARDS:**
- **Glassmorphism**: Use \`backdrop-blur-xl bg-white/10 border-white/20\` for overlays/modals.
- **Gradients**: Use subtle, mesh-like gradients for backgrounds or buttons.
- **Images**: Use reliable placeholder services (e.g., Unsplash source via keyword) that match the context.
- **Interactivity**: Include a "Preview Mode" button to toggle between the Grid View and a clickable Interactive Prototype.

*** TECHNICAL EXECUTION ***
- **Framework**: Tailwind CSS (CDN).
- **Icons**: FontAwesome (CDN) or HeroIcons (SVG).
- **Scripting**: Minimal vanilla JS for tab switching and modal toggling.
- **Data Export**: Include \`<script id="design-prompt-data">\` with the extracted design tokens for the "Copy Prompt" feature.

RETURN ONLY THE RAW HTML CODE STARTING WITH <!DOCTYPE html>.
`;

export async function bringToLife(websiteUrl: string, instructions: string, fileBase64?: string, mimeType?: string): Promise<string> {
  const parts: any[] = [];
  
  // Construct a sophisticated prompt that synthesizes all inputs
  const finalPrompt = `
  *** ACTION: GENERATE PROFESSIONAL APP DESIGN CANVAS ***
  
  **INPUT SOURCES:**
  ${websiteUrl ? `1. WEBSITE URL: ${websiteUrl}` : ''}
  ${instructions ? `2. INSTRUCTIONS: "${instructions}"` : ''}
  ${fileBase64 ? `3. VISUAL REFERENCE: [Attached Image]` : ''}
  
  **TASK:**
  Analyze the "Feature Canvas" of the inputs above.
  - If a website is provided, mimic its branding 100% but optimize for Mobile UX.
  - If an image is provided, replicate its style pixel-for-pixel as the base design system.
  - Use the instructions to define the features.
  
  **OUTPUT:**
  - Create a **High-Fidelity Mobile App Design System** in HTML.
  - Show MULTIPLE SCREENS on a responsive grid background.
  - Include a "Style Guide" section showing colors/fonts.
  - Wrap screens in iPhone 15 Pro CSS frames.
  - Ensure the design looks like a top-tier 2025 mobile app (clean, fast, fluid).
  
  **SCREENS TO BUILD:**
  - Splash, Auth, Home, and at least 3 context-specific inner screens.
  
  GENERATE HTML NOW.
  `;

  if (fileBase64 && mimeType) {
    parts.push({
      inlineData: {
        data: fileBase64,
        mimeType: mimeType,
      },
    });
  }
  
  parts.push({ text: finalPrompt });

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: parts
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.65, // Slightly lower for more rigorous design adherence
        tools: [{googleSearch: {}}], 
      },
    });

    let text = response.text || "<!-- Failed to generate content -->";
    
    // Cleanup markdown code blocks if present
    text = text.replace(/^```html\s*/, '').replace(/^```\s*/, '').replace(/```$/, '');

    return text;
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
}
