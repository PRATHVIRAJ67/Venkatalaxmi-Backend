const axios = require('axios');

const GROQ_API_KEY = process.env.GROQ_API_KEY;

/**
 * Static restaurant information used as system context for the chatbot.
 */
const restaurantInfo = `
Enjoy Your Healthy Delicious Food
We are a team of talented chefs creating memorable dining experiences with the freshest ingredients.

About Our Restaurant
Venkatalaxmi Mess is our newest venture, born from the growing demand for smaller meal packages (serving 5 to 10 people). We're here to serve fresh, homely, and hygienic food at affordable prices—perfect for locals, tourists, and working professionals.

Owner: Anantha Padmanabha Aithal  
Address: Beside Venkatalaxmi Kalyana Mantapa, Hanglur, Kundapura, Udupi - 576217  
Call Us: 9008057055, 7022197488  
Email: ananthapadmanabhaaithal@gmail.com  
Opening Hours: Monday to Sunday: 8 AM - 7 PM  

Sample Menu:
🍛 Meals (served after 12 PM):  
- Simple Meal: Rice, curry, sambar, chutney, payasa, fried snack, buttermilk  
- Special Meal: Includes sweet and special item  

🍽️ Breakfast (served after 7 AM):  
- Idli, Vada, Upittu, Avalakki, Buns, Kesari Bath  

🍬 Sweets:  
- Gulab Jamun, Kaju Katli, Jalebi, Mysore Pak  

🥟 Snacks:  
- Onion Pakoda, Mangalore Bajji, Veg Cutlet, Samosa  

We have more items on our full menu! Please visit our order page for the complete list.
`;

/**
 * Get the static restaurant information string.
 */
function getRestaurantInfo() {
    return restaurantInfo;
}

/**
 * Send a user message to the Groq API and return the assistant's reply.
 *
 * @param {string} message — the user's chat message
 * @returns {Promise<string>} the assistant's reply text
 */
async function getChatReply(message) {
    const promptMessages = [
        {
            role: 'system',
            content: `You are a helpful assistant for Venkatalaxmi Mess. You know the restaurant's details and menu. Always respond politely and suggest checking the full menu for more options. Here's the restaurant info:\n${restaurantInfo}`,
        },
        {
            role: 'user',
            content: message,
        },
    ];

    const groqResponse = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
            model: 'llama-3.3-70b-versatile',
            messages: promptMessages,
        },
        {
            headers: {
                Authorization: `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json',
            },
        }
    );

    return groqResponse.data.choices?.[0]?.message?.content || 'No reply from model.';
}

module.exports = { getRestaurantInfo, getChatReply };
