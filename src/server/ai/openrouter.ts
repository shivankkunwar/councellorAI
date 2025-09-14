export async function getAssistantReply(sessionId: string, userContent: string): Promise<string> {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://career-counselor-chat.vercel.app", // Replace with your actual domain
        "X-Title": "Career Counselor Chat",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini", // Cost-effective and fast model
        messages: [
          {
            role: "system",
            content: "You are a helpful and professional career counselor named 'Counselor'. Provide thoughtful, actionable career advice with empathy and clarity. Keep responses focused on career development, job searching, skill building, and professional growth. Be encouraging and practical in your guidance."
          },
          {
            role: "user",
            content: userContent
          }
        ],
        temperature: 0.2,
        max_tokens: 512,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("OpenRouter API error:", response.status, errorData);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.choices?.[0]?.message?.content) {
      console.error("Unexpected OpenRouter response format:", data);
      throw new Error("Unexpected response format from OpenRouter");
    }

    return data.choices[0].message.content;
  } catch (error) {
    console.error("Error calling OpenRouter:", error);
    // Return a fallback response if the API fails
    return "I'm sorry, I'm having trouble connecting to my knowledge base right now. As a career counselor, I'd recommend focusing on building in-demand skills, networking with professionals in your field, and continuously learning through online courses and practical projects. What specific career goals are you working towards?";
  }
}
