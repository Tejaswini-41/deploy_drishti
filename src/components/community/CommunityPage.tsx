import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Share2,
  Repeat2,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { GoogleGenAI } from "@google/genai";

// ---------- TYPES ----------
type CommunityPost = {
  id: string;
  title: string;
  description: string;
  likes: number;
  dislikes: number;
  comments: string[];
  reposts: number;
  date: string;
};

// ---------- STORAGE HELPERS ----------
const STORAGE_KEY = "community_posts";

const loadPosts = (): CommunityPost[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const savePosts = (posts: CommunityPost[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
};

export default function CommunityPage() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [summary, setSummary] = useState<string>("Loading AI Summary...");

  useEffect(() => {
    const initialData = loadPosts();
    setPosts(initialData);
  }, []);

  // ---------- UPDATE FUNCTIONS ----------
  const updatePosts = useCallback((newData: CommunityPost[]) => {
    setPosts(newData);
    savePosts(newData);
  }, []);

  const handleLike = (id: string) => {
    updatePosts(
      posts.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p))
    );
  };

  const handleDislike = (id: string) => {
    updatePosts(
      posts.map((p) => (p.id === id ? { ...p, dislikes: p.dislikes + 1 } : p))
    );
  };

  const handleRepost = (id: string) => {
    updatePosts(
      posts.map((p) => (p.id === id ? { ...p, reposts: p.reposts + 1 } : p))
    );
  };

  const handleComment = (id: string) => {
    const comment = prompt("Enter your comment:");
    if (!comment) return;

    updatePosts(
      posts.map((p) =>
        p.id === id ? { ...p, comments: [...p.comments, comment] } : p
      )
    );
  };

  const handleShare = () => {
    navigator.share
      ? navigator.share({ title: "Community Post", url: window.location.href })
      : alert("Share not supported on this browser");
  };

  // ---------- AI SUMMARY FUNCTION ----------
  const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

  const fetchAISummary = useCallback(async () => {
    if (posts.length === 0) {
      setSummary("No community posts yet. Add a new one!");
      return;
    }

    try {
      setSummary("Loading summary.....");
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Summarize these community posts in max 3 sentences but do not mention any count, if no data then say: "No data available yet": 
                    ${JSON.stringify(posts)}`,
      });

      const data = response.text;
      const modelText = data ?? "No data available yet";

      setSummary(modelText);
    } catch (err) {
      setSummary("✨ Community is new! No summary available yet.");
    }
  }, [posts, GEMINI_API_KEY]);

  useEffect(() => {
    fetchAISummary();
  }, [fetchAISummary]);

  return (
    <div className="min-h-screen bg-gray-50 p-6! px-10! pt-24!">
      {/* AI Summary Card */}
      <div className="mx-auto! max-w-5xl bg-linear-to-br from-white to-gray-50 border border-purple-200/50 shadow-xl p-8! rounded-3xl mb-10! transition-all hover:shadow-2xl">
        <div className="flex items-center gap-3! text-purple-600 mb-4!">
          <Sparkles className="animate-pulse" size={24} />
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-wide">
            Community Insight by AI
          </h2>
        </div>

        <p className="text-gray-700 leading-relaxed text-lg font-medium">
          {summary}
        </p>

        {/* Divider */}
        <div className="mt-6! w-full h-[1.5px] bg-linear-to-r from-purple-400/40 via-purple-600/50 to-purple-400/40"></div>

        {/* Quick Stats (Optional, auto display based on posts) */}
        {posts.length > 0 && (
          <div className="mt-6! flex gap-6! text-sm font-semibold text-gray-600">
            <span className="bg-purple-100 text-purple-700 px-3! py-1! rounded-full">
              📝 {posts.length} Posts Analyzed
            </span>
            <span className="bg-blue-100 text-blue-700 px-3! py-1! rounded-full">
              💬 {posts.reduce((a, p) => a + p.comments.length, 0)} Comments
            </span>
            <span className="bg-green-100 text-green-700 px-3! py-1! rounded-full">
              👍 {posts.reduce((a, p) => a + p.likes, 0)} Likes
            </span>
          </div>
        )}
      </div>

      {/* Add Button */}
      <div className="w-full flex justify-end">
        <Link to="/community/add-post">
          <button className="flex items-center gap-2! bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4! py-2! rounded-full shadow-md transition mb-4!">
            <PlusCircle size={20} />
            Add New Post
          </button>
        </Link>
      </div>

      {/* Posts List */}
      <div className="grid grid-cols-2 gap-6!">
        {posts.length === 0 && (
          <p className="text-center text-gray-600 text-lg">
            🚀 No posts yet! Be the first to contribute.
          </p>
        )}

        {posts.map((post) => (
          <div
            key={post.id}
            className="bg-white p-6! rounded-2xl shadow border hover:shadow-xl transition-all"
          >
            <h3 className="text-lg font-bold text-gray-900">{post.title}</h3>
            <p className="text-gray-700 mt-2!">{post.description}</p>
            <p className="text-xs text-gray-500 mt-3!">
              Posted on {new Date(post.date).toLocaleString()}
            </p>

            {/* ACTION BUTTONS */}
            <div className="flex items-center gap-4! mt-4! text-gray-600">
              <button
                onClick={() => handleLike(post.id)}
                className="flex gap-1!"
              >
                <ThumbsUp size={18} /> {post.likes}
              </button>

              <button
                onClick={() => handleDislike(post.id)}
                className="flex gap-1!"
              >
                <ThumbsDown size={18} /> {post.dislikes}
              </button>

              <button
                onClick={() => handleComment(post.id)}
                className="flex gap-1!"
              >
                <MessageSquare size={18} /> {post.comments.length}
              </button>

              <button onClick={() => handleShare()} className="flex gap-1!">
                <Share2 size={18} />
              </button>

              <button
                onClick={() => handleRepost(post.id)}
                className="flex gap-1!"
              >
                <Repeat2 size={18} /> {post.reposts}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
