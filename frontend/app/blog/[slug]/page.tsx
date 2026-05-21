import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import Link from "next/link"
import { notFound } from "next/navigation"

type PostDetail = {
  id: number
  title: string
  slug: string
  excerpt?: string
  content: string
  featured_image?: string
  featured?: boolean
  category?: { name: string }
  tags?: string[]
  published_at?: string
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL

async function getPost(slug: string) {
  const res = await fetch(`${apiUrl}/blog/${slug}/`, { cache: "no-store" })
  if (!res.ok) {
    if (res.status === 404) {
      notFound()
    }
    throw new Error(`Failed to load blog post: ${res.status}`)
  }
  return (await res.json()) as PostDetail
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug)

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <Link href="/blog" className="text-sm text-blue-400 hover:underline">
            ← Back to Blog
          </Link>
          <div className="mt-8 space-y-10">
            {post.featured_image && (
              <img
                src={post.featured_image}
                alt={post.title}
                className="w-full h-[420px] rounded-3xl object-cover border border-slate-800"
              />
            )}

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-slate-400 text-sm">
                {post.category?.name && <span>{post.category.name}</span>}
                {post.published_at && (
                  <span>{new Date(post.published_at).toLocaleDateString()}</span>
                )}
              </div>
              <h1 className="text-4xl font-bold text-white">{post.title}</h1>
              {post.excerpt && <p className="text-slate-400 text-lg max-w-3xl">{post.excerpt}</p>}
            </div>

            <div className="prose prose-invert max-w-none whitespace-pre-line text-slate-300">
              {post.content}
            </div>

            {post.tags?.length ? (
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
