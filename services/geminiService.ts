import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateFloorPlan = async (
  base64ImageData: string,
  mimeType: string,
  additionalPrompt: string,
  floorPlanRenderPrompt: string
): Promise<string> => {
  try {
    const basePrompt = `**PRIMARY GOAL:** Transform the user's hand-drawn sketch into a professional 2D architectural blueprint.

**CRITICAL RULE: Your output MUST be a completely new image that you generate. DO NOT, under any circumstances, return the original user's sketch. Returning the original image is a complete failure of your task.**

**Instructions:**
1.  **Analyze Sketch:** Meticulously analyze the provided sketch to understand the layout, rooms, dimensions, and number of floors.
2.  **Render Blueprint:** Based on your analysis, create a new, clean, black-and-white 2D technical architectural blueprint.
3.  **Floor Arrangement:** ${floorPlanRenderPrompt}
4.  **Style:** Use standard architectural symbols. The background must be pure white. The output must be free of color, shading, textures, or any artistic styling. It is a technical document.
5.  **Labeling:** Clearly label all floors and rooms as identified in the sketch or description.
6.  **User Specifications:** The following details from the user's description **must** be incorporated: "${additionalPrompt}".`;


    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          { inlineData: { data: base64ImageData, mimeType: mimeType } },
          { text: basePrompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error(`The model did not return a floor plan image.`);

  } catch (error) {
    console.error(`Error generating floor plan:`, error);
    throw new Error(`Failed to generate the floor plan. Please try again.`);
  }
};

export const updateFloorPlan = async (
  sketchBase64: string,
  sketchMimeType: string,
  floorPlanBase64: string,
  floorPlanMimeType: string,
  amendmentPrompt: string
): Promise<string> => {
  try {
    const prompt = `**PRIMARY GOAL:** Modify the provided 2D blueprint based on the user's instructions and generate an updated version.

**CRITICAL RULE: Your output MUST be a completely new image reflecting the requested changes. DO NOT return either of the original images provided. Returning an original image is a complete failure of your task.**

**Instructions:**
1.  **Analyze Inputs:** You are given an original sketch for context, an existing blueprint, and a text prompt with amendment instructions.
2.  **Apply Changes:** Meticulously apply the changes described in the user's amendment: "${amendmentPrompt}".
3.  **Preserve Structure:** Only apply the requested changes. The rest of the blueprint must remain identical.
4.  **Generate New Image:** Create and output a single, updated floor plan image.
5.  **Style:** The new image MUST maintain the same black-and-white technical blueprint style. It must be free of color, shading, or textures.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          { inlineData: { data: floorPlanBase64, mimeType: floorPlanMimeType } },
          { inlineData: { data: sketchBase64, mimeType: sketchMimeType } },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error(`The model did not return an updated floor plan image.`);

  } catch (error) {
    console.error(`Error updating floor plan:`, error);
    throw new Error(`Failed to update the floor plan. Please try again.`);
  }
};


export const generate3DPhoto = async (
  sketchBase64: string,
  sketchMimeType: string,
  floorPlanBase64: string,
  floorPlanMimeType: string,
  angle: string,
  additionalPrompt: string
): Promise<string> => {
  try {
    const prompt = `**PRIMARY GOAL:** Create ONE single photorealistic 3D exterior photo of a house.

**IMAGE ROLES (MANDATORY):**
*   **IMAGE 1 (User's Sketch):** This is your ONLY source for visual style, aesthetics, materials, and color. The final photo MUST look like the house in this sketch was built in real life.
*   **IMAGE 2 (Blueprint):** This is a TECHNICAL document for REFERENCE ONLY. Use it for dimensions, layout, and window/door placement. Its visual style is irrelevant and MUST be ignored.

**ABSOLUTE COMMAND: DO NOT output a 2D drawing, a floor plan, or a blueprint. Your output MUST be a photorealistic 3D render of the house's exterior.** Any other output is a failure.

**TASK:**
1.  Look at the user's sketch (Image 1) to understand the desired look and feel.
2.  Look at the blueprint (Image 2) to understand the technical layout.
3.  Synthesize this information to build the house.
4.  Render a single photorealistic 3D photo of the completed house from the following angle: **${angle}**.
5.  Incorporate these user requirements: **${additionalPrompt}**`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          { inlineData: { data: sketchBase64, mimeType: sketchMimeType } },
          { inlineData: { data: floorPlanBase64, mimeType: floorPlanMimeType } },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error(`Could not generate image for ${angle}. The model did not return an image.`);

  } catch (error) {
    console.error(`Error generating image for ${angle}:`, error);
    throw new Error(`Failed to generate the ${angle} image. Please try again.`);
  }
};