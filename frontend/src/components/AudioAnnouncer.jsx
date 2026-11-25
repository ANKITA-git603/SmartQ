import React, { useEffect } from 'react';
import { useQueueSocket } from '../context/SocketContext';
import { Volume2 } from 'lucide-react';

export default function AudioAnnouncer({ enabled = true }) {
  const { tvAnnouncement } = useQueueSocket();

  useEffect(() => {
    if (!tvAnnouncement || !enabled) return;

    if ('speechSynthesis' in window) {
      // Cancel ongoing speech to avoid backlog
      window.speechSynthesis.cancel();

      const text = tvAnnouncement.announcementText || `Token ${tvAnnouncement.tokenNumber}, please proceed to ${tvAnnouncement.counterNumber}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.lang = 'en-US';

      window.speechSynthesis.speak(utterance);
    }
  }, [tvAnnouncement, enabled]);

  return (
    <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
      <Volume2 className="w-4 h-4 animate-pulse" />
      <span>Voice Audio Active</span>
    </div>
  );
}
