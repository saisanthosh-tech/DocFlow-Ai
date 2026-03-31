"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * useVoiceAgent — Hook that wraps the Native Browser Web Speech API.
 *
 * Captures the user's voice dictation and fires `onTranscript(text)`.
 * Uses browser-native speech recognition, requiring zero external voice API keys.
 *
 * Usage:
 *   const { isActive, status, toggleVoice } = useVoiceAgent({
 *     onTranscript: (text) => setInput(prev => prev + " " + text),
 *   });
 */
export function useVoiceAgent({ onTranscript }) {
  const onTranscriptRef = useRef(onTranscript);
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState("disconnected");
  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const fatalErrorRef = useRef(false);
  const networkErrorShownRef = useRef(false);

  useEffect(() => {
    // Initialize Web Speech API on mount
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;       // Keep listening even if user pauses
        recognition.interimResults = false;  // Only grab final, confident sentences
        recognition.lang = "en-IN";          // Indian English accent context

        recognition.onstart = () => {
          setIsActive(true);
          setStatus("connected");
          console.log("[Voice] Speech recognition started");
        };

        recognition.onresult = (event) => {
          let currentTranscript = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              currentTranscript += event.results[i][0].transcript;
            }
          }
          if (currentTranscript.trim()) {
            console.log("[Voice] Transcribed:", currentTranscript);
            onTranscriptRef.current?.(currentTranscript.trim());
          }
        };

        recognition.onerror = (event) => {
          console.error("[Voice] Speech recognition error:", event.error);
          // Prevent infinite reconnect loops for browser/service level failures.
          if (
            event.error === "network" ||
            event.error === "service-not-allowed" ||
            event.error === "not-allowed"
          ) {
            fatalErrorRef.current = true;
            shouldListenRef.current = false;
            if (!networkErrorShownRef.current) {
              networkErrorShownRef.current = true;
              alert(
                "Voice recognition is unavailable in this browser/network. Please use Chrome/Edge and allow microphone access, then try again.",
              );
            }
          }
          setIsActive(false);
          setStatus("disconnected");
        };

        recognition.onend = () => {
          console.log("[Voice] Speech recognition ended");
          // If user still wants voice and there was no fatal error, restart.
          if (shouldListenRef.current && !fatalErrorRef.current) {
            try {
              recognition.start();
              return;
            } catch (err) {
              console.error("[Voice] Restart failed:", err);
            }
          }
          setIsActive(false);
          setStatus("disconnected");
        };

        recognitionRef.current = recognition;
      } else {
        console.warn("[Voice] Web Speech API not supported in this browser.");
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const toggleVoice = useCallback(() => {
    if (!recognitionRef.current) {
      alert("Your browser does not support the Web Speech API. Please use Chrome or Edge.");
      return;
    }

    if (isActive || shouldListenRef.current) {
      // Stop listening
      shouldListenRef.current = false;
      fatalErrorRef.current = false;
      recognitionRef.current.stop();
      setIsActive(false);
      setStatus("disconnected");
    } else {
      // Start listening
      try {
        shouldListenRef.current = true;
        fatalErrorRef.current = false;
        networkErrorShownRef.current = false;
        setStatus("connecting");
        recognitionRef.current.start();
      } catch (err) {
        console.error("[Voice] Failed to start recognition. Might already be running.", err);
        shouldListenRef.current = false;
        setStatus("disconnected");
      }
    }
  }, [isActive]);

  return {
    isActive,
    isSpeaking: false, // Native dictation doesn't speak back
    status, // "disconnected" | "connecting" | "connected"
    toggleVoice,
  };
}
