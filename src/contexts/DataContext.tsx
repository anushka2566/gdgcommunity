import React, { createContext, useContext, useState, ReactNode } from "react";

interface Event {
  id: string;
  title: string;
  date: string;
  description: string;
  imageURL: string;
  createdAt: Date;
}

interface GalleryItem {
  id: string;
  imageURL: string;
  uploaderName: string;
  likes: number;
  comments: Array<{ user: string; text: string }>;
  createdAt: Date;
}

interface Discussion {
  id: string;
  title: string;
  content: string;
  author: string;
  upvotes: number;
  replies: Array<{ user: string; replyText: string; timestamp: Date }>;
  timestamp: Date;
}

interface DataContextType {
  events: Event[];
  gallery: GalleryItem[];
  discussions: Discussion[];
  addEvent: (event: Omit<Event, "id" | "createdAt">) => void;
  addGalleryItem: (item: Omit<GalleryItem, "id" | "createdAt">) => void;
  addDiscussion: (discussion: Omit<Discussion, "id" | "timestamp">) => void;
  likeGalleryItem: (id: string) => void;
  addComment: (id: string, comment: { user: string; text: string }) => void;
  upvoteDiscussion: (id: string) => void;
  addReply: (id: string, reply: { user: string; replyText: string }) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const mockEvents: Event[] = [
  {
    id: "1",
    title: "Tech Innovation Summit 2025",
    date: "2025-11-15",
    description: "Join us for a day of inspiring talks about emerging technologies and innovation strategies.",
    imageURL: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format",
    createdAt: new Date("2025-10-01"),
  },
  {
    id: "2",
    title: "AI & Machine Learning Workshop",
    date: "2025-11-20",
    description: "Hands-on workshop covering the fundamentals of AI and ML applications.",
    imageURL: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format",
    createdAt: new Date("2025-10-05"),
  },
];

const mockGallery: GalleryItem[] = [
  {
    id: "1",
    imageURL: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format",
    uploaderName: "Teena",
    likes: 42,
    comments: [{ user: "Yaswitha", text: "Amazing event! 🎉" }],
    createdAt: new Date("2025-10-10"),
  },
  {
    id: "2",
    imageURL: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format",
    uploaderName: "Keerthi",
    likes: 38,
    comments: [],
    createdAt: new Date("2025-10-12"),
  },
  {
    id: "3",
    imageURL: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&auto=format",
    uploaderName: "Yaswitha",
    likes: 55,
    comments: [{ user: "Teena", text: "Great collaboration!" }],
    createdAt: new Date("2025-10-13"),
  },
];

const mockDiscussions: Discussion[] = [
  {
    id: "1",
    title: "Best practices for React performance optimization",
    content: "What are your go-to strategies for optimizing React applications? I'd love to hear about real-world experiences.",
    author: "Teena",
    upvotes: 24,
    replies: [
      { user: "Yaswitha", replyText: "Memoization with useMemo and React.memo has been a game changer!", timestamp: new Date("2025-10-11") },
    ],
    timestamp: new Date("2025-10-10"),
  },
  {
    id: "2",
    title: "Upcoming hackathon: Looking for team members!",
    content: "We're forming a team for the upcoming innovation hackathon. Looking for developers passionate about AI and sustainability.",
    author: "Keerthi",
    upvotes: 18,
    replies: [],
    timestamp: new Date("2025-10-12"),
  },
];

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [events, setEvents] = useState<Event[]>(mockEvents);
  const [gallery, setGallery] = useState<GalleryItem[]>(mockGallery);
  const [discussions, setDiscussions] = useState<Discussion[]>(mockDiscussions);

  const addEvent = (event: Omit<Event, "id" | "createdAt">) => {
    const newEvent: Event = {
      ...event,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    setEvents((prev) => [newEvent, ...prev]);
  };

  const addGalleryItem = (item: Omit<GalleryItem, "id" | "createdAt">) => {
    const newItem: GalleryItem = {
      ...item,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    setGallery((prev) => [newItem, ...prev]);
  };

  const addDiscussion = (discussion: Omit<Discussion, "id" | "timestamp">) => {
    const newDiscussion: Discussion = {
      ...discussion,
      id: Date.now().toString(),
      timestamp: new Date(),
    };
    setDiscussions((prev) => [newDiscussion, ...prev]);
  };

  const likeGalleryItem = (id: string) => {
    setGallery((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, likes: item.likes + 1 } : item
      )
    );
  };

  const addComment = (id: string, comment: { user: string; text: string }) => {
    setGallery((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, comments: [...item.comments, comment] } : item
      )
    );
  };

  const upvoteDiscussion = (id: string) => {
    setDiscussions((prev) =>
      prev.map((disc) =>
        disc.id === id ? { ...disc, upvotes: disc.upvotes + 1 } : disc
      )
    );
  };

  const addReply = (id: string, reply: { user: string; replyText: string }) => {
    setDiscussions((prev) =>
      prev.map((disc) =>
        disc.id === id
          ? { ...disc, replies: [...disc.replies, { ...reply, timestamp: new Date() }] }
          : disc
      )
    );
  };

  return (
    <DataContext.Provider
      value={{
        events,
        gallery,
        discussions,
        addEvent,
        addGalleryItem,
        addDiscussion,
        likeGalleryItem,
        addComment,
        upvoteDiscussion,
        addReply,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within DataProvider");
  }
  return context;
};
