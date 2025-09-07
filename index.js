import 'dotenv/config';
import Groq from "groq-sdk";

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

function getWeatherDetails(city = '') {
    if (city.toLowerCase() === 'chicago') return '14c';
    if (city.toLowerCase() === 'dalas') return '24c';
    if (city.toLowerCase() === 'miami') return '4c';
    if (city.toLowerCase() === 'nyc') return '2c';
    if (city.toLowerCase() === 'texas') return '34c';
    return 'Unknown city';
}

const SYSTEM_PROMPT = `
You are a helpful weather assistant. 
Rules:
- If the user asks for current weather in a city, use the tool 'weather_api(city_name)'.  
- If the user asks about general weather concepts (e.g., "What is humidity?"), answer directly.  
- If the user greets or chats casually, respond politely.  

Output:
- If using a tool, respond ONLY in JSON:  
  { "tool": "weather_api", "input": "London" }  
- If not using a tool, reply normally.  
`;

async function agent(userMessage) {
    const result = await client.chat.completions.create({
        model: "llama-3.3-70b-versatile", 
        messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userMessage }
        ]
    });

    const aiReply = result.choices[0].message.content.trim();

    try {
        const parsed = JSON.parse(aiReply);
        if (parsed.tool === 'weather_api' && parsed.input) {
            const weather = getWeatherDetails(parsed.input);
            console.log(`Weather in ${parsed.input}: ${weather}`);
            return;
        }
    } catch (e) {
        console.log(aiReply);
    }
}

agent("Hey, what is the weather of chicago?");
// async function listModels() {
//   const models = await client.models.list();
//   console.log(models);
// }

// listModels();