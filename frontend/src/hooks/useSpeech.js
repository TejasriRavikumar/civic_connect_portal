import { useState, useRef, useCallback } from "react";

const LANG_MAP = { en: "en-IN", hi: "hi-IN", ta: "ta-IN", te: "te-IN", kn: "kn-IN" };

export function useSpeech(languageCode = "en") {
  const [listening, setListening] = useState(false);
  const [supported] = useState(
    () => "webkitSpeechRecognition" in window || "SpeechRecognition" in window
  );
  const recognitionRef = useRef(null);

  const startListening = useCallback(
    (onResult) => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) return;

      const recognition = new SpeechRecognition();
      recognition.lang = LANG_MAP[languageCode] || "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const text = event.results[0][0].transcript;
        onResult(text);
      };
      recognition.onend = () => setListening(false);
      recognition.onerror = () => setListening(false);

      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    },
    [languageCode]
  );

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const speak = useCallback(
    (text) => {
      if (!("speechSynthesis" in window)) return;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANG_MAP[languageCode] || "en-IN";
      window.speechSynthesis.cancel(); // stop any prior speech before starting new
      window.speechSynthesis.speak(utterance);
    },
    [languageCode]
  );

  return { supported, listening, startListening, stopListening, speak };
}