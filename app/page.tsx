'use client';

import { useState, useRef, useEffect } from 'react';

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [conversation, setConversation] = useState<Array<{ role: string; content: string }>>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsProcessing(true);
    }
  };

  const processAudio = async (audioBlobParam: Blob) => {
    try {
      // Send audio to speech-to-text API
      const formData = new FormData();
      formData.append('audio', audioBlobParam);

      const sttResponse = await fetch('/api/speech-to-text', {
        method: 'POST',
        body: formData,
      });

      const { text } = await sttResponse.json();
      setTranscript(text);

      // Send transcript to Claude API
      const chatResponse = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: conversation,
        }),
      });

      const { response: aiResponse } = await chatResponse.json();
      setResponse(aiResponse);

      // Update conversation history
      setConversation(prev => [
        ...prev,
        { role: 'user', content: text },
        { role: 'assistant', content: aiResponse },
      ]);

      // Convert response to speech
      const ttsResponse = await fetch('/api/text-to-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: aiResponse }),
      });

      const audioArrayBuffer = await ttsResponse.arrayBuffer();
      const audioBlob = new Blob([audioArrayBuffer], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(audioBlob);

      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play();
      }
    } catch (error) {
      console.error('Error processing audio:', error);
      alert('Error processing your request. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const clearConversation = () => {
    setConversation([]);
    setTranscript('');
    setResponse('');
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2 text-gray-800 dark:text-white">
          AI Calling Agent
        </h1>
        <p className="text-center text-gray-600 dark:text-gray-300 mb-8">
          Press the button and speak to start a voice conversation
        </p>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 mb-6">
          <div className="flex flex-col items-center gap-6">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isProcessing}
              className={`w-32 h-32 rounded-full flex items-center justify-center text-white font-semibold text-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                  : isProcessing
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-500 hover:bg-blue-600'
              }`}
            >
              {isRecording ? (
                <span className="flex flex-col items-center">
                  <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
                    <rect x="6" y="4" width="8" height="12" rx="1" />
                  </svg>
                  <span className="text-sm mt-1">Stop</span>
                </span>
              ) : isProcessing ? (
                <span className="flex flex-col items-center">
                  <svg className="animate-spin w-12 h-12" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span className="text-sm mt-1">Processing</span>
                </span>
              ) : (
                <span className="flex flex-col items-center">
                  <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 110-12 6 6 0 010 12z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm mt-1">Speak</span>
                </span>
              )}
            </button>

            <p className="text-gray-600 dark:text-gray-400 text-center">
              {isRecording
                ? 'Listening... Click to stop'
                : isProcessing
                ? 'Processing your message...'
                : 'Click to start speaking'}
            </p>
          </div>

          <audio ref={audioRef} className="hidden" />
        </div>

        {conversation.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
                Conversation
              </h2>
              <button
                onClick={clearConversation}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
              >
                Clear
              </button>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {conversation.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-lg ${
                    msg.role === 'user'
                      ? 'bg-blue-100 dark:bg-blue-900 ml-8'
                      : 'bg-gray-100 dark:bg-gray-700 mr-8'
                  }`}
                >
                  <p className="font-semibold text-sm mb-1 text-gray-700 dark:text-gray-300">
                    {msg.role === 'user' ? 'You' : 'Assistant'}
                  </p>
                  <p className="text-gray-800 dark:text-gray-200">{msg.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
