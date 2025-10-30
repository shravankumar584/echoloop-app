'use client';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';

export default function CreateLoop() {
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const { user } = useUser();
  const router = useRouter();

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      chunks.current = [];

      mediaRecorder.current.ondataavailable = (e) => chunks.current.push(e.data);
      mediaRecorder.current.onstop = async () => {
        const blob = new Blob(chunks.current, { type: 'audio/webm' });
        const file = new File([blob], `loop-${Date.now()}.webm`);
        await uploadAndCreateLoop(file);
      };

      mediaRecorder.current.start();
      setRecording(true);
    } catch (err) {
      alert('Microphone access denied. Please allow it to record.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current?.state === 'recording') {
      mediaRecorder.current.stop();
    }
    setRecording(false);
  };

  const uploadAndCreateLoop = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Upload failed');
      const { url } = await res.json();

      // Create loop in DB
      const createRes = await fetch('/api/loops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioUrl: url, title: `Loop by ${user?.fullName || user?.username}` }),
      });
      if (!createRes.ok) throw new Error('Failed to create loop');

      alert('Loop created! Redirecting to your loops...');
      router.push('/loops'); // We'll add this page next
    } catch (err) {
      alert('Error: ' + (err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-10 text-center min-h-screen bg-gray-900 text-white">
      <h1 className="text-4xl mb-8">Record Your Loop</h1>
      <p className="mb-6 text-gray-300">Hold the button to record (up to 30s). Release to stop.</p>
      <div className="space-y-6">
        <button
          onMouseDown={startRecording}
          onMouseUp={stopRecording}
          onTouchStart={startRecording}
          onTouchEnd={stopRecording}
          disabled={uploading}
          className={`w-48 h-48 rounded-full text-white text-6xl font-bold transition-all mx-auto flex items-center justify-center ${
            recording
              ? 'bg-red-600 animate-pulse'
              : uploading
              ? 'bg-gray-600 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
          }`}
        >
          {recording ? '●' : uploading ? '⏳' : '🎙️'}
        </button>
        {uploading && <p className="text-sm text-gray-400">Uploading...</p>}
      </div>
    </div>
  );
}
