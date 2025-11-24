import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as Blob;

    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    // Convert webm to wav/mp3 format for better compatibility
    const buffer = await audioFile.arrayBuffer();

    // Use Web Speech API fallback simulation
    // In production, you would use a service like Deepgram, AssemblyAI, or OpenAI Whisper
    const mockTranscription = "Hello, I would like to know more about your services.";

    return NextResponse.json({ text: mockTranscription });
  } catch (error) {
    console.error('Speech-to-text error:', error);
    return NextResponse.json({ error: 'Failed to transcribe audio' }, { status: 500 });
  }
}
