import { useState, useEffect, useRef } from "react";
import { Bot, X, Send, MapPin, Search } from "lucide-react";

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<
    { text: string; from: "user" | "bot"; time: string }[]
  >([]);
  
  const [locations, setLocations] = useState<string[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<string[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const msgRef = useRef<HTMLDivElement>(null);

  // Fetch Locations
  useEffect(() => {
    fetch("http://localhost:8000/locations")
      .then((res) => res.json())
      .then((data) => {
        setLocations(data.locations);
        setFilteredLocations(data.locations);
      })
      .catch(() => console.log("Location fetch failed"));
  }, []);

  const handleSend = async () => {
    if (!message.trim() || !selectedLocation) return;

    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg = message;
    setMessages((prev) => [
      ...prev,
      { text: userMsg, from: "user", time: timestamp },
      { text: "Thinking...", from: "bot", time: timestamp },
    ]);
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: selectedLocation,
          question: userMsg,
          mode: "drive",
          time: timestamp,
        }),
      });

      const data = await res.json();
      setMessages((prev) =>
        prev.map((m, i) =>
          i === prev.length - 1
            ? { ...m, text: data.answer || "No reply 🤖" }
            : m
        )
      );
    } catch (err) {
      setMessages((prev) =>
        prev.map((m, i) =>
          i === prev.length - 1
            ? { ...m, text: "Error getting response!" }
            : m
        )
      );
    }
    setLoading(false);
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    setDropdownOpen(true);

    const filtered = locations.filter((loc: string) =>
      loc.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredLocations(filtered);
  };

  const handleSelectLocation = (loc: string) => {
    setSelectedLocation(loc);
    setSearchText(loc);
    setDropdownOpen(false);
  };

  const onClick = () => setOpen((prev) => !prev);

  const handleClickOutside = (e: MouseEvent) => {
    const popup = document.getElementById("chatbot-popup");
    const chatButton = document.getElementById("chatbot-btn");

    if (
      open &&
      popup &&
      !popup.contains(e.target as Node) &&
      chatButton &&
      !chatButton.contains(e.target as Node)
    ) {
      setOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  useEffect(() => {
    msgRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <>
      {/* Floating Button */}
      <button
        id="chatbot-btn"
        onClick={onClick}
        className="fixed bottom-8 right-8 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-center z-9999 transition-all duration-300 cursor-pointer animate-[float_3s_ease-in-out_infinite]"
        title="Open Chatbot"
      >
        <Bot size={55} className="p-2!" />
      </button>

      {/* Chat Window */}
      {open && (
        <div
          id="chatbot-popup"
          className="fixed bottom-22 right-8 w-[400px] max-w-full h-[600px] rounded-xl shadow-[0_8px_32px_rgba(31,38,135,0.37)] backdrop-blur-xl bg-white/30 border border-white/20 flex flex-col z-9999 animate-[fadeInUp_0.35s_ease] overflow-hidden"
        >

          {/* Header */}
          <div className="flex justify-between items-center p-3! bg-white/20 backdrop-blur-md border-b border-white/30">
            <h4 className="font-semibold text-md text-gray-900">
              Smart Assistant
            </h4>
            <button onClick={onClick} className="hover:bg-white/30 p-1! rounded-full transition cursor-pointer" title="Close">
              <X size={18} className="text-gray-800" />
            </button>
          </div>

          {/* 🔥 Location Selector */}
          <div className="p-3! border-b border-white/20 relative bg-white/30 backdrop-blur-lg">
            <div className="flex items-center gap-2! bg-white rounded-xl! border border-gray-300! shadow-md! cursor-text">
              <Search size={18} className="text-indigo-600 ml-3!" />
              <input
                type="text"
                placeholder="Select Location..."
                value={searchText}
                onChange={(e) => handleSearch(e.target.value)}
                className="flex-1! px-2! py-2! outline-none! bg-transparent text-gray-700!"
                onFocus={() => setDropdownOpen(true)}
              />
            </div>

            {dropdownOpen && searchText && (
              <div className="absolute w-full! mt-2! bg-white shadow-lg! rounded-lg max-h-40 overflow-y-auto border border-gray-200! z-999!">
                {filteredLocations.length > 0 ? (
                  filteredLocations.map((loc, index) => (
                    <div
                      key={index}
                      onClick={() => handleSelectLocation(loc)}
                      className="px-4! py-2! hover:bg-indigo-50! cursor-pointer! flex items-center gap-2!"
                    >
                      <MapPin size={16} className="text-indigo-600" />
                      <span className="text-gray-700 text-sm">{loc}</span>
                    </div>
                  ))
                ) : (
                  <p className="px-4! py-2! text-gray-400 text-sm">No match found</p>
                )}
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 p-3! overflow-y-auto space-y-3 bg-linear-to-br from-white/40 to-white/10">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex flex-col ${msg.from === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
              >
                <div
                  className={`px-4! py-2! text-sm rounded-2xl shadow-md ${
                    msg.from === "user"
                      ? "bg-indigo-600 text-white rounded-br-sm"
                      : "bg-white/70 text-gray-800 rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-gray-600 mt-1!">{msg.time}</span>
              </div>
            ))}
            <div ref={msgRef} />
          </div>

          {/* Input Area */}
          <div className="flex items-center gap-2! p-3! border-t border-white/25 bg-white/30 backdrop-blur-xl">
            <input
              type="text"
              placeholder={selectedLocation ? "Type a message..." : "Select location first!"}
              disabled={!selectedLocation}
              className="flex-1 px-3! py-2! bg-white/60 text-gray-900 border border-white/40 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none backdrop-blur-md disabled:bg-gray-300! disabled:text-gray-500!"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <button
              onClick={handleSend}
              disabled={!selectedLocation || loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white p-2! rounded-xl shadow-lg transition cursor-pointer disabled:bg-gray-400!"
              title="Send Message"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
