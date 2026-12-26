"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Heart } from "lucide-react";
import type { Batch } from "@/lib/api";

const LIKES_KEY = "studyiq-liked-batches";

function readLikes(): Set<string> {
  try {
    const raw = localStorage.getItem(LIKES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function BatchCard({ batch }: { batch: Batch }) {
  const [imgError, setImgError] = useState(false);
  const [liked, setLiked] = useState(false);
  const showImage = Boolean(batch.thumbnail) && !imgError;

  useEffect(() => {
    setLiked(readLikes().has(batch.batch_id));
  }, [batch.batch_id]);

  const toggleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const set = readLikes();
    if (set.has(batch.batch_id)) {
      set.delete(batch.batch_id);
      setLiked(false);
    } else {
      set.add(batch.batch_id);
      setLiked(true);
    }
    try {
      localStorage.setItem(LIKES_KEY, JSON.stringify([...set]));
    } catch {
      // ignore storage errors
    }
  };

  return (
    <Link href={`/batch/${batch.batch_id}`} className="course-card">
      <div className="c-thumb">
        {showImage ? (
          <Image
            src={encodeURI(batch.thumbnail)}
            alt={batch.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="c-thumb-placeholder">
            <BookOpen className="h-10 w-10" />
          </div>
        )}
        <button
          type="button"
          onClick={toggleLike}
          className={`like-btn ${liked ? "liked" : ""}`}
          aria-label={liked ? "Remove bookmark" : "Bookmark batch"}
          aria-pressed={liked}
        >
          <Heart className="h-4 w-4" fill={liked ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="c-body">
        <h3 className="c-name">{batch.title}</h3>
        <div className="c-price-row">
          <span className="c-price">Unlocked</span>
          <span className="c-mrp">#{batch.batch_id}</span>
        </div>
        <span className="parmar-view-link">
          View Subjects <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}