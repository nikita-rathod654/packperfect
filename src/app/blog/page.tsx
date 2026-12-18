import React from "react";
import Link from "next/link";
import { Calendar, User, ArrowRight } from "lucide-react";
import { getBlogPosts } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 py-10 space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Knowledge Center
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#152c4e] mt-1">
          Packaging Guides & Blog
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Technical articles and buyer guides on packaging automation
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          No blog articles published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition"
            >
              <div className="h-48 bg-slate-50 p-4 flex items-center justify-center border-b border-slate-100">
                <img
                  src={post.coverImage || "/images/site/about-hero.jpg"}
                  alt={post.title}
                  className="h-full w-full object-contain group-hover:scale-105 transition"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-3 text-[11px] text-slate-400 mb-2">
                  <span className="flex items-center gap-1">
                    <User className="h-3.5 w-3.5" /> {post.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />{" "}
                    {new Date(post.publishedAt).toLocaleDateString("en-IN")}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#152c4e] group-hover:text-orange-600 line-clamp-2">
                  {post.title}
                </h2>
                <p className="mt-2 text-xs text-slate-600 line-clamp-3 flex-1">{post.excerpt}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-orange-600">
                  Read Full Article <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
