import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 });
    }

    // Generate silence audio as placeholder
    // In production, you would use ElevenLabs, Google TTS, or similar service
    const sampleRate = 24000;
    const duration = 2; // 2 seconds
    const numSamples = sampleRate * duration;

    // Create a simple WAV file with silence
    const wavHeader = createWavHeader(numSamples, sampleRate);
    const audioData = new Int16Array(numSamples).fill(0);

    const wavBuffer = new ArrayBuffer(wavHeader.length + audioData.byteLength);
    const view = new Uint8Array(wavBuffer);
    view.set(wavHeader, 0);
    view.set(new Uint8Array(audioData.buffer), wavHeader.length);

    return new NextResponse(wavBuffer, {
      headers: {
        'Content-Type': 'audio/wav',
        'Content-Length': wavBuffer.byteLength.toString(),
      },
    });
  } catch (error) {
    console.error('Text-to-speech error:', error);
    return NextResponse.json({ error: 'Failed to generate speech' }, { status: 500 });
  }
}

function createWavHeader(numSamples: number, sampleRate: number): Uint8Array {
  const header = new ArrayBuffer(44);
  const view = new DataView(header);

  // "RIFF" chunk descriptor
  view.setUint32(0, 0x52494646, false); // "RIFF"
  view.setUint32(4, 36 + numSamples * 2, true); // File size - 8
  view.setUint32(8, 0x57415645, false); // "WAVE"

  // "fmt " sub-chunk
  view.setUint32(12, 0x666d7420, false); // "fmt "
  view.setUint32(16, 16, true); // Subchunk size
  view.setUint16(20, 1, true); // Audio format (PCM)
  view.setUint16(22, 1, true); // Number of channels
  view.setUint32(24, sampleRate, true); // Sample rate
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample

  // "data" sub-chunk
  view.setUint32(36, 0x64617461, false); // "data"
  view.setUint32(40, numSamples * 2, true); // Subchunk size

  return new Uint8Array(header);
}
