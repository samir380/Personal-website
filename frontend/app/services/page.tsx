import Link from "next/link"
import { Navbar } from "@/components/shared/navbar"
import { Footer } from "@/components/shared/footer"

const apiUrl = process.env.NEXT_PUBLIC_API_URL

async function getServices() {
  const res = await fetch(`${apiUrl}/services/`, { cache: "no-store" })
  const data = await res.json()
  return data.results || []
}

export default async function ServicesPage() {
  const services = await getServices()

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <h1 className="text-4xl font-bold mb-12">Services</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service: any) => (
              <div key={service.id} className="bg-slate-900 p-8 rounded-xl border border-slate-800">
                <h3 className="text-xl font-semibold text-white mb-4">{service.title}</h3>
                <p className="text-slate-400">{service.short_description}</p>
                {service.features?.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {service.features.map((feature: string, i: number) => (
                      <li key={i} className="text-slate-300 text-sm flex items-center gap-2">
                        <span className="h-1.5 w-1.5 bg-blue-400 rounded-full" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                )}
                {service.consultation_enabled && (
                  <Link
                    href="/contact#contact"
                    className="mt-6 inline-flex items-center justify-center px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm transition"
                  >
                    Book Consultation
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
