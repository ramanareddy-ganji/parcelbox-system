import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useState } from 'react'
import { FileText, Rss, Image, Plus, Edit, Trash2, X, Check } from 'lucide-react'
import toast from 'react-hot-toast'

type CmsTab = 'pages' | 'blog' | 'banners'

export default function CmsAdminPage() {
  const [tab, setTab] = useState<CmsTab>('pages')

  return (
    <div className="space-y-6 page-transition">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Website CMS</h1>
        <p className="text-gray-500 text-sm mt-1">Manage website content, pages, blog and banners</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {([
          { key: 'pages', label: 'Pages', icon: FileText },
          { key: 'blog', label: 'Blog Posts', icon: Rss },
          { key: 'banners', label: 'Hero Banners', icon: Image },
        ] as const).map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === key ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === 'pages' && <PagesTab />}
      {tab === 'blog' && <BlogTab />}
      {tab === 'banners' && <BannersTab />}
    </div>
  )
}

// ─── CMS Pages ───────────────────────────────────────────────────────────────

function PagesTab() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>({ title: '', slug: '', pageType: 'STATIC', content: '', isPublished: false })

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-cms-pages'],
    queryFn: () => adminApi.getCmsPages()
  })
  const pages = data?.data?.data?.content || []

  const saveMut = useMutation({
    mutationFn: (d: any) => adminApi.saveCmsPage(d),
    onSuccess: () => { toast.success('Page saved'); qc.invalidateQueries({ queryKey: ['admin-cms-pages'] }); setShowForm(false); setEditing(null) },
    onError: () => toast.error('Failed to save'),
  })
  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteCmsPage(id),
    onSuccess: () => { toast.success('Page deleted'); refetch() },
    onError: () => toast.error('Failed to delete'),
  })

  const openEdit = (p: any) => { setEditing(p); setForm({ ...p }); setShowForm(true) }
  const openAdd = () => { setEditing(null); setForm({ title: '', slug: '', pageType: 'STATIC', content: '', isPublished: false }); setShowForm(true) }
  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={openAdd} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={15} /> New Page
        </button>
      </div>

      {showForm && (
        <div className="card border-2 border-primary-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">{editing ? 'Edit Page' : 'New Page'}</h3>
            <button onClick={() => setShowForm(false)} className="p-1 rounded hover:bg-gray-100"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="label">Title *</label>
              <input className="input-field" value={form.title} onChange={e => f('title', e.target.value)} placeholder="About Us" />
            </div>
            <div>
              <label className="label">Slug *</label>
              <input className="input-field" value={form.slug} onChange={e => f('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'))} placeholder="about-us" />
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input-field" value={form.pageType} onChange={e => f('pageType', e.target.value)}>
                {['STATIC', 'SERVICE', 'LEGAL', 'FAQ'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 mt-5">
              <input type="checkbox" id="page-pub" checked={form.isPublished} onChange={e => f('isPublished', e.target.checked)} className="rounded" />
              <label htmlFor="page-pub" className="text-sm">Published</label>
            </div>
          </div>
          <div>
            <label className="label">Content (HTML/Markdown)</label>
            <textarea className="input-field resize-y font-mono text-xs" rows={8} value={form.content || ''}
              onChange={e => f('content', e.target.value)} placeholder="Page content..." />
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => saveMut.mutate(form)} disabled={saveMut.isPending || !form.title || !form.slug}
              className="btn-primary text-sm px-5 py-2">{saveMut.isPending ? 'Saving...' : editing ? 'Update' : 'Create'}</button>
            <button onClick={() => setShowForm(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
          </div>
        </div>
      )}

      <div className="card overflow-hidden p-0">
        {isLoading ? <div className="p-8 text-center text-gray-400">Loading...</div> : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b">
                {['Slug', 'Title', 'Type', 'Published', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pages.length === 0 && <tr><td colSpan={5} className="text-center py-8 text-gray-400">No pages</td></tr>}
              {pages.map((p: any) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-primary-700">/{p.slug}</td>
                  <td className="px-4 py-3 font-medium">{p.title}</td>
                  <td className="px-4 py-3 text-gray-500">{p.pageType}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${p.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Edit size={14} /></button>
                      <button onClick={() => { if (confirm('Delete this page?')) deleteMut.mutate(p.id) }}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

// ─── Blog Posts ───────────────────────────────────────────────────────────────

function BlogTab() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>({ title: '', slug: '', category: '', excerpt: '', content: '', authorName: '', isPublished: false })

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-blog-posts'],
    queryFn: () => adminApi.getBlogPosts()
  })
  const posts = data?.data?.data?.content || []

  const saveMut = useMutation({
    mutationFn: (d: any) => adminApi.saveBlogPost(d),
    onSuccess: () => { toast.success('Post saved'); qc.invalidateQueries({ queryKey: ['admin-blog-posts'] }); setShowForm(false); setEditing(null) },
    onError: () => toast.error('Failed to save'),
  })
  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteBlogPost(id),
    onSuccess: () => { toast.success('Post deleted'); refetch() },
    onError: () => toast.error('Failed to delete'),
  })

  const openEdit = (p: any) => { setEditing(p); setForm({ ...p }); setShowForm(true) }
  const openAdd = () => { setEditing(null); setForm({ title: '', slug: '', category: '', excerpt: '', content: '', authorName: '', isPublished: false }); setShowForm(true) }
  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={openAdd} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={15} /> New Post
        </button>
      </div>

      {showForm && (
        <div className="card border-2 border-primary-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">{editing ? 'Edit Post' : 'New Post'}</h3>
            <button onClick={() => setShowForm(false)} className="p-1 rounded hover:bg-gray-100"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
            <div className="md:col-span-2">
              <label className="label">Title *</label>
              <input className="input-field" value={form.title}
                onChange={e => f('title', e.target.value)} placeholder="Blog post title" />
            </div>
            <div>
              <label className="label">Slug *</label>
              <input className="input-field" value={form.slug}
                onChange={e => f('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'))} placeholder="my-blog-post" />
            </div>
            <div>
              <label className="label">Category</label>
              <input className="input-field" value={form.category || ''}
                onChange={e => f('category', e.target.value)} placeholder="Shipping Tips" />
            </div>
            <div>
              <label className="label">Author Name</label>
              <input className="input-field" value={form.authorName || ''}
                onChange={e => f('authorName', e.target.value)} placeholder="John Smith" />
            </div>
            <div className="flex items-center gap-2 mt-5">
              <input type="checkbox" id="post-pub" checked={form.isPublished} onChange={e => f('isPublished', e.target.checked)} className="rounded" />
              <label htmlFor="post-pub" className="text-sm">Published</label>
            </div>
          </div>
          <div className="mb-4">
            <label className="label">Excerpt</label>
            <textarea className="input-field resize-none" rows={2} value={form.excerpt || ''}
              onChange={e => f('excerpt', e.target.value)} placeholder="Short summary..." />
          </div>
          <div>
            <label className="label">Content</label>
            <textarea className="input-field resize-y font-mono text-xs" rows={8} value={form.content || ''}
              onChange={e => f('content', e.target.value)} placeholder="Full post content..." />
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => saveMut.mutate(form)} disabled={saveMut.isPending || !form.title || !form.slug}
              className="btn-primary text-sm px-5 py-2">{saveMut.isPending ? 'Saving...' : editing ? 'Update' : 'Create'}</button>
            <button onClick={() => setShowForm(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
          </div>
        </div>
      )}

      <div className="card overflow-hidden p-0">
        {isLoading ? <div className="p-8 text-center text-gray-400">Loading...</div> : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b">
                {['Title', 'Category', 'Author', 'Published', 'Views', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {posts.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400">No blog posts</td></tr>}
              {posts.map((p: any) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{p.title}</td>
                  <td className="px-4 py-3 text-gray-500">{p.category || '-'}</td>
                  <td className="px-4 py-3 text-gray-500">{p.authorName || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${p.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.viewCount || 0}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Edit size={14} /></button>
                      <button onClick={() => { if (confirm('Delete this post?')) deleteMut.mutate(p.id) }}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

// ─── Banners ─────────────────────────────────────────────────────────────────

function BannersTab() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>({ title: '', subtitle: '', ctaText: '', ctaLink: '', displayOrder: 0, isActive: true })

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: () => adminApi.getBanners()
  })
  const banners = data?.data?.data || []

  const saveMut = useMutation({
    mutationFn: (d: any) => adminApi.saveBanner(d),
    onSuccess: () => { toast.success('Banner saved'); qc.invalidateQueries({ queryKey: ['admin-banners'] }); setShowForm(false); setEditing(null) },
    onError: () => toast.error('Failed to save'),
  })
  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteBanner(id),
    onSuccess: () => { toast.success('Banner deleted'); refetch() },
    onError: () => toast.error('Failed to delete'),
  })

  const openEdit = (b: any) => { setEditing(b); setForm({ ...b }); setShowForm(true) }
  const openAdd = () => { setEditing(null); setForm({ title: '', subtitle: '', ctaText: '', ctaLink: '', displayOrder: 0, isActive: true }); setShowForm(true) }
  const f = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }))

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={openAdd} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
          <Plus size={15} /> New Banner
        </button>
      </div>

      {showForm && (
        <div className="card border-2 border-primary-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">{editing ? 'Edit Banner' : 'New Banner'}</h3>
            <button onClick={() => setShowForm(false)} className="p-1 rounded hover:bg-gray-100"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="label">Title *</label>
              <input className="input-field" value={form.title} onChange={e => f('title', e.target.value)} placeholder="Ship Worldwide with Ease" />
            </div>
            <div>
              <label className="label">CTA Text</label>
              <input className="input-field" value={form.ctaText || ''} onChange={e => f('ctaText', e.target.value)} placeholder="Get a Quote" />
            </div>
            <div className="md:col-span-2">
              <label className="label">Subtitle</label>
              <input className="input-field" value={form.subtitle || ''} onChange={e => f('subtitle', e.target.value)} placeholder="Fast, reliable international delivery" />
            </div>
            <div>
              <label className="label">CTA Link</label>
              <input className="input-field" value={form.ctaLink || ''} onChange={e => f('ctaLink', e.target.value)} placeholder="/pricing" />
            </div>
            <div>
              <label className="label">Display Order</label>
              <input type="number" className="input-field" value={form.displayOrder} onChange={e => f('displayOrder', parseInt(e.target.value))} />
            </div>
            <div className="flex items-center gap-2 mt-5">
              <input type="checkbox" id="banner-active" checked={form.isActive} onChange={e => f('isActive', e.target.checked)} className="rounded" />
              <label htmlFor="banner-active" className="text-sm">Active</label>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => saveMut.mutate(form)} disabled={saveMut.isPending || !form.title}
              className="btn-primary text-sm px-5 py-2">{saveMut.isPending ? 'Saving...' : editing ? 'Update' : 'Create'}</button>
            <button onClick={() => setShowForm(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
          </div>
        </div>
      )}

      <div className="card overflow-hidden p-0">
        {isLoading ? <div className="p-8 text-center text-gray-400">Loading...</div> : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b">
                {['Title', 'Subtitle', 'CTA', 'Order', 'Active', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {banners.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400">No banners</td></tr>}
              {banners.map((b: any) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{b.title}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs max-w-xs truncate">{b.subtitle || '-'}</td>
                  <td className="px-4 py-3 text-primary-600">{b.ctaText || '-'}</td>
                  <td className="px-4 py-3 text-gray-500">{b.displayOrder}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${b.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {b.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(b)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Edit size={14} /></button>
                      <button onClick={() => { if (confirm('Delete this banner?')) deleteMut.mutate(b.id) }}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
