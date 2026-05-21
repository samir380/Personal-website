import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import Link from "next/link"

const apiUrl = process.env.NEXT_PUBLIC_API_URL

async function getPosts() {
  const res = await fetch(`${apiUrl}/blog/`, { cache: "no-store" })
  const data = await res.json()
  return data.results || []
}

export default async function BlogPage() {
  const posts = await getPosts()

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <h1 className="text-4xl font-bold mb-12">Blog</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post: any) => (
              <Link href={`/blog/${post.slug}`} key={post.id}>
                <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden hover:border-blue-500/50 transition-colors">
                  {post.featured_image && (
                    <img src={post.featured_image} alt={post.title} className="w-full h-48 object-cover" />
                  )}
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      {post.featured && <span className="px-2 py-0.5 bg-blue-400/10 text-blue-400 text-xs rounded">Featured</span>}
                      <span className="text-slate-500 text-xs">{post.category?.name}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">{post.title}</h3>
                    <p className="text-slate-400 text-sm mt-2 line-clamp-2">{post.excerpt}</p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {post.tags?.slice(0, 3).map((tag: string) => (
                        <span key={tag} className="px-2 py-1 bg-slate-800 text-slate-300 text-xs rounded">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
