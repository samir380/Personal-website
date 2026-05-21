export interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  role: 'superadmin' | 'admin'
}

export interface Profile {
  id: string
  headline: string
  title: string
  short_intro: string
  long_bio: string
  founder_story: string
  mission_statement: string
  profile_photo: string
  resume_url: string
  location: string
  years_experience: number
  social_links: {
    linkedin?: string
    github?: string
    twitter?: string
    whatsapp?: string
  }
  certifications: Array<{
    name: string
    issuer: string
    year: number
    url?: string
  }>
  achievements: Array<{
    title: string
    description: string
    year: number
  }>
  industries: string[]
}

export interface Project {
  id: string
  title: string
  slug: string
  short_description: string
  full_case_study?: string
  category?: ProjectCategory
  technologies: string[]
  project_status: 'in_progress' | 'completed' | 'archived'
  github_link?: string
  live_demo_link?: string
  featured: boolean
  featured_image?: string
  images?: ProjectImage[]
  published_at?: string
  meta_title?: string
  meta_description?: string
}

export interface ProjectCategory {
  id: string
  name: string
  slug: string
  description?: string
}

export interface ProjectImage {
  id: string
  image: string
  caption?: string
  is_featured: boolean
}

export interface Service {
  id: string
  title: string
  slug: string
  short_description: string
  full_description?: string
  icon?: string
  features: string[]
  pricing_visible: boolean
  price_range?: string
  consultation_enabled: boolean
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt?: string
  content: string
  category?: BlogCategory
  tags: string[]
  featured_image?: string
  author?: User
  status: 'draft' | 'published' | 'archived'
  featured: boolean
  view_count: number
  published_at?: string
}

export interface BlogCategory {
  id: string
  name: string
  slug: string
}

export interface Testimonial {
  id: string
  client_name: string
  client_title?: string
  client_company?: string
  client_photo?: string
  content: string
  rating?: number
  featured: boolean
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  subject?: string
  message: string
  lead_status: string
  reply_status: string
  created_at: string
}

export interface DashboardStats {
  total_projects: number
  total_blog_posts: number
  total_inquiries: number
  total_testimonials: number
  total_visitors: number
  recent_contacts: ContactMessage[]
}