import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"
import Link from "next/link"

async function getProjects() {
  const res = await fetch("http://localhost:8000/api/v1/projects/", { cache: "no-store" })
  const data = await res.json()
  return data.results || []
}

export default async function ProjectsPage() {
  const projects = await getProjects()

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <h1 className="text-4xl font-bold mb-12">Projects</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project: any) => (
              <Link href={`/projects/${project.slug}`} key={project.id}>
                <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden hover:border-blue-500/50 transition-colors">
                  {project.featured_image && (
                    <img src={project.featured_image} alt={project.title} className="w-full h-48 object-cover" />
                  )}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                    <p className="text-slate-400 text-sm mt-2">{project.short_description}</p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {project.technologies?.slice(0, 3).map((tech: string) => (
                        <span key={tech} className="px-2 py-1 bg-slate-800 text-slate-300 text-xs rounded">{tech}</span>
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
