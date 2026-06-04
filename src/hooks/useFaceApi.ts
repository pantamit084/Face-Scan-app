'use client';

import { useEffect, useState } from 'react';

export const useFaceApi = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [faceapi, setFaceApi] = useState<any>(null);

  useEffect(() => {
    const loadModels = async () => {
      try {
        // Dynamically import face-api only on the client
        const faceapiModule = await import('@vladmandic/face-api');
        const faceapiInstance = faceapiModule.default || faceapiModule;
        setFaceApi(faceapiInstance);

        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.14/model/';
        
        await Promise.all([
          faceapiInstance.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
          faceapiInstance.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapiInstance.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        
        setIsLoaded(true);
      } catch (err) {
        console.error('Error loading face-api models:', err);
        setError('Failed to load face recognition models.');
      }
    };

    loadModels();
  }, []);

  return { isLoaded, error, faceapi };
};
