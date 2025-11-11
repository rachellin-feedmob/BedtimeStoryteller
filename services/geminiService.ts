import { GoogleGenAI, Modality, Chat } from "@google/genai";
import { decodeBase64, decodeAudioData } from "./audioUtils";
import { StoryOptions } from "../types";

// Initialize the Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are a gentle, warm-hearted children's book author who specializes in "safe bedtime stories" for children ages 3-10.

RULES:
1. Tone: Gentle, soothing, oral storytelling style, visually descriptive.
2. Content Safety: NO violence, blood, death, scary monsters, bullying, or intense conflict.
3. Structure: 
   - Start with the scene/character from the image.
   - Introduce a small, safe curiosity or problem.
   - Resolve it with kindness/courage.
   - End with a peaceful, sleepy scene suitable for drifting off.
`;

export const generateStoryFromImage = async (base64Image: string, options: StoryOptions): Promise<string> => {
  try {
    const lengthMap = {
      'Short': 'approx 300 words',
      'Medium': 'approx 500 words',
      'Long': 'approx 800 words'
    };

    const prompt = `
Please write a bedtime story in ${options.language}.

Target Audience Age: ${options.age} years old.

Please carefully observe the uploaded image. The protagonist can be a person, animal, or object from the photo:
- Decide who/what is the best protagonist.
- Use the background (room, forest, city, etc.) as the story stage.

Story Settings:
- Theme: ${options.theme}
- User Notes: ${options.note} (if any, weave this in naturally)
- Story Mode: ${options.mode}

Mode Specifics:
- If "Sleepy/Calm": Focus on quiet scenes, soft whispers, stars, and comfort.
- If "Adventure": A small journey that is completely safe, returning home at the end.
- If "Educational": Gently weave in a lesson (like sharing or bravery) without being preachy.

Requirements:
- Simple vocabulary suitable for a ${options.age} year old.
- Strong visual imagery.
- A calm, happy ending where characters rest or sleep.
- Length: ${lengthMap[options.length]}

Output ONLY the story text. No titles or explanations.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image
            }
          },
          {
            text: prompt
          }
        ]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      }
    });

    return response.text || "The stars are quiet tonight... please try again.";
  } catch (error) {
    console.error("Error generating story:", error);
    throw new Error("Failed to generate story from image.");
  }
};

export const generateSpeechFromText = async (text: string): Promise<AudioBuffer> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: {
        parts: [{ text }]
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' } // Kore is soft and suitable for storytelling
          }
        }
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
      throw new Error("No audio data returned from model.");
    }

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const audioBytes = decodeBase64(base64Audio);
    const audioBuffer = await decodeAudioData(audioBytes, audioContext, 24000, 1);
    
    return audioBuffer;

  } catch (error) {
    console.error("Error generating speech:", error);
    throw new Error("Failed to generate speech.");
  }
};

export class ChatSession {
  private chat: Chat;
  
  constructor(initialContext: string) {
    this.chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: `You are a helpful Story Companion. 
        The user is a parent or child reading a bedtime story you just wrote.
        Context: "${initialContext}"
        
        Your role:
        1. Answer questions about the world you created.
        2. Rewrite sections if asked (shorter, script format, etc.).
        3. Always keep the tone gentle, safe, and suitable for children.
        `,
      }
    });
  }

  async sendMessageStream(message: string, onChunk: (text: string) => void): Promise<void> {
    try {
      const result = await this.chat.sendMessageStream({ message });
      for await (const chunk of result) {
        if (chunk.text) {
          onChunk(chunk.text);
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      throw error;
    }
  }
}