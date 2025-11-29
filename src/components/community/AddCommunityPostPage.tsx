import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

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

export default function AddCommunityPostPage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      alert("Please fill out all fields!");
      return;
    }

    const newPost: CommunityPost = {
      id: crypto.randomUUID(),
      title,
      description,
      likes: 0,
      dislikes: 0,
      comments: [],
      reposts: 0,
      date: new Date().toISOString(),
    };

    const existingPosts = loadPosts();
    const updated = [newPost, ...existingPosts];
    savePosts(updated);

    navigate("/community"); // Redirect back to community page
  };

  return (
    <div className="min-h-screen! my-auto! bg-gray-50 ">
        <div className="p-6! pt-24! flex justify-center">
      <div className="bg-white shadow-lg p-8! rounded-2xl w-full! max-w-xl border">
        
        <button
          onClick={() => navigate("/community")}
          className="flex items-center gap-2! mb-6! text-blue-600 hover:text-blue-800 transition cursor-pointer"
        >
          <ArrowLeft size={20} /> Back to Community
        </button>

        <h2 className="text-2xl font-bold text-gray-900 mb-6!">
          Add New Community Post
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5!">
          <div>
            <label className="block text-gray-700 font-semibold mb-1!">
              Title
            </label>
            <input
              type="text"
              className="w-full border rounded-lg px-3! py-2! text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter post title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-1!">
              Description
            </label>
            <textarea
              className="w-full border rounded-lg px-3! py-2! text-gray-800 min-h-[120px] resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Write the post content..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            ></textarea>
          </div>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4! py-3! rounded-lg shadow-md transition"
          >
            Post to Community
          </button>
        </form>
      </div>
    </div>
    </div>
  );
}
