import { GoogleGenerativeAI } from "@google/generative-ai";

export async function processImageWithGemini(apiKey, file, modelName = "gemini-1.5-flash") {
    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: modelName });

        // Convert file to base64
        const base64Data = await fileToGenerativePart(file);

        const prompt = `
      Analyze this image of a handwritten sales log.
      
      Look for:
      1. A date, usually at the top of the page. Format it as YYYY-MM-DD.
      2. A list of sales items. Each row typically contains an Article Code and a Description:
         - The **Code** is usually a short string (e.g., "123", "A-1", "10.5", "BK-40", "WCN01"). It can be purely numeric OR mixed letters/numbers.
         - The **Description** is the main text of the item.
         - The order might vary (Code then Description, or Description then Code). Look for the visual column structure.
      
      IMPORTANT: Capture ALL valid item rows.
      
      ITEMS TO IGNORE (Be specific):
      - ONLY ignore lines that clearly start with "Caja", "Total", or represent a sum of money at the end of a section.
      - Do NOT ignore a line just because the code is complex (like "WCN01").
      - Ignore completely empty lines.

      IMPORTANT: Check for a QUANTITY indicator.
      - If there is a number before the article name/description (sometimes alone, sometimes inside a circle), that is the quantity.
      - If no number is explicitly visible at the start, assume the quantity is 1.
      
      Return ONLY a valid JSON object with this exact structure:
      {
        "date": "YYYY-MM-DD" or null,
        "items": [
          { "code": "string", "description": "string", "quantity": number }
        ]
      }
    `;

        const result = await model.generateContent([prompt, base64Data]);
        const response = await result.response;
        const text = response.text();

        // Clean up markdown code blocks if present
        const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(cleanJson);

    } catch (error) {
        console.error("Gemini API Error Full Details:", error);
        // Extract the most useful message
        let msg = error.message || "Failed to process image";
        if (msg.includes("400")) msg += " (Bad Request - Check Image/Prompt)";
        if (msg.includes("401") || msg.includes("403")) msg += " (Invalid API Key)";
        if (msg.includes("429")) msg += " (Rate Limited)";
        if (msg.includes("500")) msg += " (Google Server Error)";

        throw new Error(msg);
    }
}

async function fileToGenerativePart(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result.split(',')[1];
            resolve({
                inlineData: {
                    data: base64String,
                    mimeType: file.type
                }
            });
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}
