import { v4 as uuidv4 } from "uuid";
import type { ChatSession } from "@/components/Sidebar";
import type { Message } from "@/components/chat/MessageBubble";

// Mock chat sessions
export const mockSessions: ChatSession[] = [
  {
    id: "session-1",
    title: "Career Transition to Tech",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    lastMessageAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    messageCount: 12,
  },
  {
    id: "session-2", 
    title: "Interview Preparation Tips",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    lastMessageAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
    messageCount: 8,
  },
  {
    id: "session-3",
    title: "Salary Negotiation Strategies", 
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
    lastMessageAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    messageCount: 15,
  },
  {
    id: "session-4",
    title: "Building a Portfolio",
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 2 weeks ago
    lastMessageAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
    messageCount: 6,
  },
];

// Mock messages for different sessions
export const mockMessages: Record<string, Message[]> = {
  "session-1": [
    {
      id: "msg-1",
      role: "user",
      content: "I'm currently working in marketing but I want to transition to a tech career. Where should I start?",
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      id: "msg-2",
      role: "assistant", 
      content: "Great question! Transitioning to tech from marketing is definitely possible and your marketing background will be valuable. Here are some key steps to consider:\n\n**1. Identify your target role:**\n- Product Management (leverages your marketing skills)\n- UX/UI Design\n- Digital Marketing Specialist\n- Data Analytics\n- Software Development\n\n**2. Develop relevant skills:**\n- For PM: Learn about product lifecycle, user research, basic technical concepts\n- For Development: Start with HTML/CSS/JavaScript or Python\n- For Data: SQL, Excel/Google Sheets, basic statistics\n\n**3. Build a portfolio:**\n- Document marketing campaigns with data-driven results\n- Create case studies showing problem-solving skills\n- Build small projects in your chosen field\n\nWhat specific area of tech interests you most?",
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 5 * 60 * 1000),
    },
    {
      id: "msg-3",
      role: "user",
      content: "I'm really interested in Product Management. I love the strategic thinking and working with different teams.",
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 10 * 60 * 1000),
    },
    {
      id: "msg-4",
      role: "assistant",
      content: "Perfect choice! Product Management is an excellent transition from marketing. Here's a focused roadmap:\n\n**Skills to develop:**\n- **User Research**: Learn methods like interviews, surveys, usability testing\n- **Data Analysis**: SQL basics, understanding metrics and KPIs\n- **Technical Understanding**: Basic knowledge of APIs, databases, software development lifecycle\n- **Product Strategy**: Market analysis, competitive research, roadmap planning\n\n**Practical steps:**\n1. **Take courses**: Consider Google's Product Management course or Coursera's offerings\n2. **Practice**: Use tools like Figma for wireframing, Notion for documentation\n3. **Network**: Join PM communities like Product School, attend local meetups\n4. **Build credibility**: Write about product insights on LinkedIn, start a blog\n\n**Leverage your marketing background:**\n- Customer insights and market research experience\n- Understanding of user personas and customer journey\n- Campaign performance analysis translates to product metrics\n\nWould you like me to suggest specific resources or help you create a learning timeline?",
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 15 * 60 * 1000),
    },
  ],
  "session-2": [
    {
      id: "msg-5",
      role: "user",
      content: "I have a technical interview coming up next week. Any tips for preparation?",
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
    {
      id: "msg-6",
      role: "assistant",
      content: "Absolutely! Here's a comprehensive preparation strategy:\n\n**Technical Preparation:**\n- **Review fundamentals**: Data structures, algorithms, system design basics\n- **Practice coding**: Use LeetCode, HackerRank, or CodeSignal\n- **Mock interviews**: Practice with friends or use platforms like Pramp\n\n**Day-of-interview tips:**\n- **Think out loud**: Explain your reasoning as you work\n- **Ask clarifying questions**: Don't assume, ask for requirements\n- **Start simple**: Get a basic solution working first, then optimize\n- **Test your code**: Walk through examples and edge cases\n\n**Behavioral questions:**\n- Prepare STAR method examples (Situation, Task, Action, Result)\n- Have stories ready about challenges, teamwork, and leadership\n\n**Questions to ask them:**\n- \"What does a typical day look like?\"\n- \"What are the biggest challenges facing the team?\"\n- \"How do you measure success in this role?\"\n\nWhat type of role is this for? I can give more specific advice based on the position.",
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 10 * 60 * 1000),
    },
  ],
};

// Function to generate a mock AI response
export function generateMockAIResponse(userMessage: string): string {
  const responses = [
    "That's a great question! Let me help you think through this systematically...",
    "I understand your concern. Here's what I'd recommend based on current industry trends...",
    "This is a common challenge many professionals face. Here are some proven strategies...",
    "Let me break this down into actionable steps you can take...",
    "That's an excellent point to consider. Here's how I'd approach this situation...",
  ];

  const randomResponse = responses[Math.floor(Math.random() * responses.length)];
  
  // Simulate different types of responses based on keywords
  if (userMessage.toLowerCase().includes("salary") || userMessage.toLowerCase().includes("negotiate")) {
    return `${randomResponse}\n\n**Salary Negotiation Tips:**\n- Research market rates using Glassdoor, PayScale, or Levels.fyi\n- Document your achievements and quantify your impact\n- Consider the total compensation package, not just base salary\n- Practice your negotiation conversation beforehand\n- Be prepared to walk away if the offer doesn't meet your minimum requirements\n\nWould you like me to help you prepare specific talking points for your negotiation?`;
  }
  
  if (userMessage.toLowerCase().includes("interview")) {
    return `${randomResponse}\n\n**Interview Preparation Framework:**\n1. **Research the company**: Mission, values, recent news, competitors\n2. **Understand the role**: Read the job description carefully, identify key requirements\n3. **Prepare examples**: Use the STAR method for behavioral questions\n4. **Practice technical skills**: Depending on the role, brush up on relevant technical knowledge\n5. **Prepare questions**: Show genuine interest by asking thoughtful questions\n\n**Common questions to prepare for:**\n- "Tell me about yourself"\n- "Why are you interested in this role/company?"\n- "Describe a challenging situation and how you handled it"\n\nWhat type of interview are you preparing for?`;
  }
  
  if (userMessage.toLowerCase().includes("skill") || userMessage.toLowerCase().includes("learn")) {
    return `${randomResponse}\n\n**Skill Development Strategy:**\n- **Identify gaps**: Compare your current skills with job requirements in your target role\n- **Create a learning plan**: Break down skills into manageable chunks with deadlines\n- **Mix learning methods**: Online courses, books, hands-on projects, mentorship\n- **Practice consistently**: Dedicate regular time each day/week to skill building\n- **Build a portfolio**: Document your learning with projects and case studies\n\n**Popular learning platforms:**\n- Coursera, Udemy, LinkedIn Learning for courses\n- GitHub for coding projects\n- Kaggle for data science\n- Behance/Dribbble for design\n\nWhat specific skills are you looking to develop?`;
  }
  
  return `${randomResponse}\n\nI'd be happy to provide more specific guidance if you can share more details about your situation. What particular aspect would you like to explore further?`;
}

// Function to create a new session
export function createNewSession(title: string = "New Conversation"): ChatSession {
  return {
    id: uuidv4(),
    title,
    createdAt: new Date(),
    lastMessageAt: new Date(),
    messageCount: 0,
  };
}

// Function to create a new message
export function createMessage(role: "user" | "assistant", content: string): Message {
  return {
    id: uuidv4(),
    role,
    content,
    createdAt: new Date(),
  };
}

