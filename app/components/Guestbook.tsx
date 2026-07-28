"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";

type Post = {
  id: string;
  name: string;
  message: string;
  created_at: string;
};

type Errors = {
  name?: string;
  message?: string;
};

function formatTime(iso: string) {
  const date = new Date(iso);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${month}월 ${day}일 ${hh}:${mm}`;
}

export default function Guestbook() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    async function loadPosts() {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setLoadError("방명록을 불러오지 못했어요.");
      } else {
        setPosts(data ?? []);
      }
      setLoading(false);
    }

    loadPosts();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    const nextErrors: Errors = {};

    if (!trimmedName) nextErrors.name = "이름을 입력해주세요.";
    if (!trimmedMessage) nextErrors.message = "메시지를 입력해주세요.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const { data, error } = await supabase
      .from("posts")
      .insert({ name: trimmedName, message: trimmedMessage })
      .select()
      .single();
    setSubmitting(false);

    if (error) {
      setErrors({ message: "저장에 실패했어요. 다시 시도해주세요." });
      return;
    }

    setPosts((prev) => [data, ...prev]);
    setName("");
    setMessage("");
    setErrors({});
  }

  return (
    <div className="mx-auto flex w-full max-w-[400px] flex-col gap-4 px-5 py-10">
      <header className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#E7E5EF] bg-white px-6 py-6 text-center">
        <h1 className="flex items-center gap-1.5 text-xl font-bold text-[#2B2660]">
          <span>📮</span>
          나의 방명록
        </h1>
        <p className="text-sm text-[#9B99A8]">10초 안에 흔적을 남겨주세요</p>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-3 rounded-2xl border border-[#E7E5EF] bg-white p-5"
      >
        <div className="flex flex-col gap-1.5">
          <input
            id="name"
            type="text"
            aria-label="이름"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="이름"
            className="w-full rounded-xl border border-[#E7E5EF] px-4 py-3 text-sm text-[#2B2660] outline-none placeholder:text-[#B2B0C0] focus:border-[#E4776A]"
          />
          {errors.name && (
            <p className="text-xs text-red-500">{errors.name}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <textarea
            id="message"
            aria-label="메시지"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="메시지를 남겨주세요"
            rows={4}
            className="w-full resize-none rounded-xl border border-[#E7E5EF] px-4 py-3 text-sm text-[#2B2660] outline-none placeholder:text-[#B2B0C0] focus:border-[#E4776A]"
          />
          {errors.message && (
            <p className="text-xs text-red-500">{errors.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 w-full rounded-xl bg-[#E4776A] py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#D9634F] disabled:opacity-60"
        >
          {submitting ? "남기는 중..." : "남기기"}
        </button>
      </form>

      <div className="rounded-2xl border border-[#E7E5EF] bg-white">
        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-[#B2B0C0]">
            불러오는 중...
          </div>
        ) : loadError ? (
          <div className="px-6 py-12 text-center text-sm text-red-500">
            {loadError}
          </div>
        ) : posts.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#B2B0C0]">
            아직 남겨진 메시지가 없어요.
            <br />
            첫 방명록을 남겨보세요!
          </div>
        ) : (
          <ul>
            {posts.map((post, i) => (
              <li
                key={post.id}
                className={`px-5 py-4 ${
                  i !== posts.length - 1 ? "border-b border-[#EEEDF2]" : ""
                }`}
              >
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <span className="font-bold text-[#2B2660]">
                    {post.name}
                  </span>
                  <span className="shrink-0 text-xs text-[#B2B0C0]">
                    {formatTime(post.created_at)}
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#4B4A57]">
                  {post.message}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
