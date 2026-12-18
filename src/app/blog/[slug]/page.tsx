import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { getBlogPostBySlug } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-10 space-y-6">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Blog
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <User className="h-4 w-4 text-orange-500" /> {post.author}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4 text-orange-500" />{" "}
            {new Date(post.publishedAt).toLocaleDateString("en-IN", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#152c4e] leading-tight">
          {post.title}
        </h1>

        {post.coverImage && (
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-6 flex items-center justify-center max-h-80">
            <img
              src={post.coverImage}
              alt={post.title}
              className="max-h-64 object-contain"
            />
          </div>
        )}

        <p className="text-base font-medium text-slate-700 border-l-4 border-orange-500 pl-4">
          {post.excerpt}
        </p>

        <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
          {post.content}
        </div>
      </div>
    </article>
  );
}
