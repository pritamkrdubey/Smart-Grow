
import { GoogleGenAI } from "@google/genai";
import { SensorData, WeatherData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateFarmingInsights = async (
  sensorData: SensorData,
  weather: WeatherData,
  language: string
): Promise<string> => {
  const prompt = `
    You are an expert agricultural AI assistant. Analyze the following greenhouse data and provide actionable advice for a farmer in 3-4 concise sentences.
    
    Data:
    - Temperature: ${sensorData.temperature}°C
    - Humidity: ${sensorData.humidity}%
    - Soil Moisture: ${sensorData.soilMoisture}%
    - Light: ${sensorData.lightIntensity} lux
    - Water Tank Level: ${sensorData.tankLevel}%
    
    Weather Outside: ${weather.condition}, ${weather.temp}°C
    
    Respond in ${language} language. Keep it encouraging and helpful.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating insights. Please try again later.";
  }
};

export const chatWithAI = async (message: string, history: string[]): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Context: You are a helpful farming assistant. History: ${history.join('\n')} \nUser: ${message}`,
        });
        return response.text || "I didn't understand that.";
    } catch (error) {
        console.error("Chat Error:", error);
        return "Sorry, I am having trouble connecting right now.";
    }
}

export const generatePredictionAnalysis = async (
    cropName: string,
    avgTemp: number,
    avgHum: number,
    avgSoil: number,
    language: string
): Promise<string> => {
    const prompt = `
    You are an advanced agricultural predictive model.
    Crop: ${cropName}
    Past 3 Days Trend:
    - Avg Temp: ${avgTemp}°C
    - Avg Humidity: ${avgHum}%
    - Avg Soil Moisture: ${avgSoil}%

    Predict potential risks for the next 3 days and suggest 3 specific actions.
    Format your response in simple ${language} as a bulleted list.
    Highlight if risk is High, Moderate, or Low.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "Prediction unavailable.";
    } catch (error) {
        return "AI Service Unavailable.";
    }
};
