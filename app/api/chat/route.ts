import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { message, history } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'No message provided' }, { status: 400 });
    }

    // Simulate Claude API response
    // In production, you would integrate with Anthropic's API
    const responses = [
      "Thank you for reaching out! I'm here to help you with any questions or concerns you may have. How can I assist you today?",
      "That's a great question! Let me help you with that. Our services are designed to provide comprehensive solutions tailored to your needs.",
      "I understand what you're looking for. Based on what you've told me, I can recommend several options that might work well for your situation.",
      "I appreciate you sharing that information. Let me think about the best way to address your request and provide you with the most helpful response.",
      "That makes sense. I'm here to ensure you have all the information you need to make an informed decision. What else would you like to know?",
    ];

    const response = responses[Math.floor(Math.random() * responses.length)];

    return NextResponse.json({ response });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: 'Failed to generate response' }, { status: 500 });
  }
}
