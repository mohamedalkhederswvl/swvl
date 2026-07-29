import { useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

/**
 * Hook للتواصل المباشر مع AI عبر Socket.IO مع عرض تدريجي (streaming)
 * يعطي المستخدم تجربة كتابة حية بدلاً من انتظار الرد كاملاً
 */
export function useStreamAI() {
  const [content, setContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  const stop = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const generate = useCallback(({ prompt, provider, apiKey, model, system, onChunk, onDone }) => {
    // تنظيف أي جلسة سابقة
    stop();
    setError(null);
    setContent('');

    const socket = io('/', {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsStreaming(true);
      socket.emit('generate-stream', { prompt, provider, apiKey, model, system });
    });

    socket.on('chunk', (data) => {
      setContent((prev) => {
        const next = prev + data.text;
        onChunk?.(next);
        return next;
      });
    });

    socket.on('done', () => {
      setIsStreaming(false);
      onDone?.();
      socket.disconnect();
      socketRef.current = null;
    });

    socket.on('error', (data) => {
      const msg = data?.message || '❌ فشل الاتصال';
      setError(msg);
      setIsStreaming(false);
      socket.disconnect();
      socketRef.current = null;
    });

    socket.on('connect_error', (err) => {
      const msg = '❌ تعذر الاتصال بخادم البث';
      setError(msg);
      setIsStreaming(false);
      socketRef.current = null;
    });
  }, [stop]);

  return { content, isStreaming, error, generate, stop };
}
