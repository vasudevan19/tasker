import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import MakeRequest from "../../types/MakeRequest";
import type {
  AiTaskStoreResponse,
  FloatingVoiceAssistantProps,
  PolishTextResponse,
} from "../../types/TaskTypes";

const FloatingVoiceAssistant = ({
  setDataChanged,
}: FloatingVoiceAssistantProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const rawSpeechRef = useRef("");

  useEffect(() => {
    const SpeechRecognitionCtor =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) return;

    const recognition = new SpeechRecognitionCtor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      rawSpeechRef.current = event.results[0][0].transcript;
      setTranscript(rawSpeechRef.current); // Shows raw text while speaking
    };

    recognition.onend = async () => {
      setIsListening(false);
      if (!rawSpeechRef.current.trim()) return;

      // Auto-correct / polish the text via Laravel when user stops speaking
      setIsPolishing(true);
      setFeedback("✨ AI is polishing your sentence...");

      try {
        const response = await MakeRequest<PolishTextResponse>({
          method: "post",
          url: "/ai-tasks/polish-text",
          data: { transcript: rawSpeechRef.current },
        });

        setTranscript(response?.data.cleaned_text ?? rawSpeechRef.current); // Updates box with clean text
        setFeedback("");
      } catch (err) {
        setFeedback("⚠️ Could not auto-correct text.");
        if (!axios.isAxiosError(err)) {
          console.error("common error", err);
        }
      } finally {
        setIsPolishing(false);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.stop();
    };
  }, []);

  const toggleListening = () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      toast.error("Speech recognition not supported. Use Chrome or Edge.");
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      rawSpeechRef.current = "";
      setTranscript("");
      setFeedback("");
      recognition.start();
      setIsListening(true);
    }
  };

  const handleSubmitTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transcript.trim()) return;

    setLoading(true);
    setFeedback("");

    try {
      const response = await MakeRequest<AiTaskStoreResponse>({
        method: "post",
        url: "/ai-tasks/store",
        data: { text: transcript },
      });

      if (response?.status === 201) {
        setFeedback("🚀 Task created successfully!");
        setTranscript("");
        setDataChanged((prev) => !prev);
        setTimeout(() => {
          setIsOpen(false);
          setFeedback("");
        }, 2000);
      }
    } catch (err) {
      setFeedback("❌ Failed to create task.");
      if (!axios.isAxiosError(err)) {
        console.error("common error", err);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <div className="mb-4 w-80 bg-white rounded-2xl shadow-2xl border border-olive-200 p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-olive-800 text-sm">
              ✨ AI Voice Assistant
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-olive-400 hover:text-olive-600 font-bold cursor-pointer"
            >
              &times;
            </button>
          </div>

          <form onSubmit={handleSubmitTask}>
            <div className="relative">
              <textarea
                rows={3}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Speak your mind..."
                disabled={isPolishing}
                className="w-full p-3 text-sm border border-olive-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-olive-500 resize-none pr-10 disabled:bg-olive-50"
              />
              <button
                type="button"
                onClick={toggleListening}
                className={`absolute bottom-3 right-3 p-1 rounded-full text-white w-10 h-10 transition-all cursor-pointer ${
                  isListening
                    ? "bg-olive-400 animate-pulse"
                    : "bg-olive-100 hover:bg-olive-50"
                }`}
              >
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M6 11L6 13" stroke="#474739" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M9 9L9 15" stroke="#474739" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M15 9L15 15" stroke="#474739" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M18 11L18 13" stroke="#474739" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 11L12 13" stroke="#474739" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>
              </button>
            </div>

            {feedback && (
              <p className="text-xs mt-2 font-medium text-center text-olive-600">
                {feedback}
              </p>
            )}

            <div className="mt-3">
              <button
                type="submit"
                disabled={loading || isPolishing || !transcript.trim()}
                className="w-full py-2 bg-olive-600 hover:bg-olive-700 text-white rounded-xl text-sm font-medium transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Saving..." : "Create Task"}
              </button>
            </div>
          </form>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-12 h-12 bg-olive-400 hover:bg-olive-400 text-white rounded-full shadow-lg items-center justify-center text-2xl transition-transform hover:scale-105 cursor-pointer ${isOpen ? "hidden" : "flex"}`}
      >
        <svg width="34px" height="34px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M12 14.2857C13.4229 14.2857 14.5714 13.1371 14.5714 11.7143V6.57143C14.5714 5.14857 13.4229 4 12 4C10.5771 4 9.42857 5.14857 9.42857 6.57143V11.7143C9.42857 13.1371 10.5771 14.2857 12 14.2857Z" fill="#474739"></path> <path d="M16.5429 11.7143H18C18 14.6371 15.6686 17.0543 12.8571 17.4743V20.2857H11.1429V17.4743C8.33143 17.0543 6 14.6371 6 11.7143H7.45714C7.45714 14.2857 9.63429 16.0857 12 16.0857C14.3657 16.0857 16.5429 14.2857 16.5429 11.7143Z" fill="#474739"></path> </g></svg>
      </button>
    </div>
  );
};

export default FloatingVoiceAssistant;
