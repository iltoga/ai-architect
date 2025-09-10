import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateFloorPlan = async (
  base64ImageData: string,
  mimeType: string,
  additionalPrompt: string
): Promise<string> => {
  try {
    let basePrompt = `You are an expert architect. Your task is to create a 2D architectural floor plan based on the provided building sketch and user description.

**Crucial Instructions:**
1.  **Analyze Sketch:** Meticulously analyze the exterior sketch to infer the internal layout, number of floors, and overall dimensions.
2.  **Create Floor Plans:** Generate a clear, professional 2D floor plan for each floor of the building. Arrange all floor plans neatly into a single image.
3.  **Labeling:** Clearly label each floor plan (e.g., 'Ground Floor', 'First Floor').
4.  **Details:** The plans must be detailed, including room layouts, positions of doors and windows that match the exterior, and key features. The style should be that of a professional architectural blueprint.`;

    if (additionalPrompt && additionalPrompt.trim() !== '') {
      basePrompt += `
5.  **User Specifications:** The following details **must** be incorporated: "${additionalPrompt}".`;
    }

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
    const prompt = `You are an expert architect. You are given an existing floor plan, an original exterior sketch for context, and a set of instructions for changes. Your task is to update the floor plan according to the instructions.

**Crucial Instructions:**
1.  **Primary Reference:** The provided floor plan image is your primary reference.
2.  **Apply Changes:** Meticulously apply the changes described in the user's amendment: "${amendmentPrompt}".
3.  **Preserve Structure:** You **must** keep the rest of the floor plan identical. **Only apply the requested changes.** Do not alter, add, or remove any other elements.
4.  **Output:** Your output must be a single, complete, updated floor plan image in the same professional architectural style as the original.`;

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
    let basePrompt = `Your task is to act as an expert architect and CGI artist. You will be given an exterior sketch, a corresponding set of floor plans, and user specifications. Your goal is to combine these to create a single, photorealistic photograph of the finished house.

**Crucial Instructions:**
1.  **Synthesize Inputs:** Use the exterior sketch for the house's overall shape, style, roof design, and aesthetic. Use the floor plans to inform the exact placement of windows, doors, and the building's underlying structure.
2.  **Strict Adherence:** The generated image **must** be a direct, photorealistic extrapolation of the provided designs. **Do not alter, add, or remove any architectural elements** from the sketch or floor plans. The final image must depict **exactly** the building specified.
3.  **Realism & Viewpoint:** Render the house with realistic lighting, textures, and materials, from a ${angle.toLowerCase()}.`;

    if (additionalPrompt && additionalPrompt.trim() !== '') {
      basePrompt += `
4.  **User Specifications:** The following details **must** be incorporated into the final image: "${additionalPrompt}".`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          { inlineData: { data: sketchBase64, mimeType: sketchMimeType } },
          { inlineData: { data: floorPlanBase64, mimeType: floorPlanMimeType } },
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
    
    throw new Error(`Could not generate image for ${angle}. The model did not return an image.`);

  } catch (error) {
    console.error(`Error generating image for ${angle}:`, error);
    throw new Error(`Failed to generate the ${angle} image. Please try again.`);
  }
};