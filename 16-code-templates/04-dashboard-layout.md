# Template: Dashboard Layout Completo

> Sidebar + Header + Main content. Mobile responsive. Con Next.js 14 + Tailwind.

---

## app/(dashboard)/layout.tsx

```tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/dashboard/sidebar'
import { Header } from '@/components/dashboard/header'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar user={session.user} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header user={session.user} />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
```

---

## components/dashboard/sidebar.tsx

```tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Package, Users, Settings,
  BarChart3, ShoppingCart, FileText, ChevronLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Productos', href: '/dashboard/products', icon: Package },
  { name: 'Pedidos', href: '/dashboard/orders', icon: ShoppingCart },
  { name: 'Usuarios', href: '/dashboard/users', icon: Users },
  { name: 'Reportes', href: '/dashboard/reports', icon: BarChart3 },
  { name: 'Contenido', href: '/dashboard/content', icon: FileText },
]

const bottomNavigation = [
  { name: 'Configuración', href: '/dashboard/settings', icon: Settings },
]

interface SidebarProps {
  user: { name?: string | null; email?: string | null; avatar?: string | null; role?: string }
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className={cn(
      'flex flex-col border-r border-gray-200 bg-white transition-all duration-300',
      collapsed ? 'w-16' : 'w-64'
    )}>
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-gray-200">
        {!collapsed && (
          <span className="text-lg font-bold text-gray-900">Mi App</span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
        >
          <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 space-y-1 px-2 py-4">
        {navigation.map(item => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.name}
              href={item.href}
              title={collapsed ? item.name : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <item.icon className={cn('h-5 w-5 shrink-0', isActive ? 'text-blue-600' : '')} />
              {!collapsed && <span>{item.name}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Bottom nav */}
      <div className="border-t border-gray-200 px-2 py-4 space-y-1">
        {bottomNavigation.map(item => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{item.name}</span>}
            </Link>
          )
        })}
      </div>

      {/* User info */}
      {!collapsed && (
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-medium">
              {user.name?.[0]?.toUpperCase() ?? 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-900">{user.name}</p>
              <p className="truncate text-xs text-gray-500">{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
```

---

## components/dashboard/header.tsx

```tsx
'use client'
import { signOut } from 'next-auth/react'
import { Bell, LogOut, Search, User } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface HeaderProps {
  user: { name?: string | null; email?: string | null }
}

export function Header({ user }: HeaderProps) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      {/* Search */}
      <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 w-64">
        <Search className="h-4 w-4 text-gray-400 shrink-0" />
        <input
          placeholder="Buscar..."
          className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none w-full"
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <button className="relative rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50"
          >
            <div className="h-6 w-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-medium">
              {user.name?.[0]?.toUpperCase() ?? 'U'}
            </div>
            <span className="text-gray-700 font-medium">{user.name}</span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-48 rounded-xl border border-gray-200 bg-white shadow-lg z-50">
              <div className="p-3 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
              <div className="p-1">
                <button
                  onClick={() => router.push('/dashboard/settings')}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <User className="h-4 w-4" />
                  Mi perfil
                </button>
                <button
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
```

---

## components/dashboard/stats-cards.tsx

```tsx
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCard {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  icon: React.ElementType
  iconBg?: string
  iconColor?: string
}

export function StatsCards({ stats }: { stats: StatCard[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map(stat => (
        <div key={stat.title} className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div className={cn('rounded-lg p-2', stat.iconBg ?? 'bg-blue-50')}>
              <stat.icon className={cn('h-5 w-5', stat.iconColor ?? 'text-blue-600')} />
            </div>
            {stat.change !== undefined && (
              <span className={cn(
                'flex items-center gap-1 text-xs font-medium',
                stat.change > 0 ? 'text-green-600' : stat.change < 0 ? 'text-red-600' : 'text-gray-500'
              )}>
                {stat.change > 0 ? <TrendingUp className="h-3 w-3" /> :
                 stat.change < 0 ? <TrendingDown className="h-3 w-3" /> :
                 <Minus className="h-3 w-3" />}
                {Math.abs(stat.change)}%
              </span>
            )}
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500 mt-1">{stat.title}</p>
            {stat.changeLabel && (
              <p className="text-xs text-gray-400 mt-1">{stat.changeLabel}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
```

---

## app/(dashboard)/page.tsx — Dashboard Home

```tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { Package, Users, ShoppingCart, DollarSign } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export const metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  const [totalProducts, totalUsers, totalOrders] = await Promise.all([
    prisma.product.count({ where: { userId: session!.user.id, deletedAt: null } }),
    prisma.user.count({ where: { active: true } }),
    prisma.order?.count() ?? 0,
  ])

  const stats = [
    {
      title: 'Total Productos',
      value: totalProducts,
      icon: Package,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      change: 12,
      changeLabel: 'vs mes anterior',
    },
    {
      title: 'Usuarios',
      value: totalUsers,
      icon: Users,
      iconBg: 'bg-purple-50',
      iconColor: 'text-purple-600',
      change: 8,
    },
    {
      title: 'Pedidos',
      value: totalOrders,
      icon: ShoppingCart,
      iconBg: 'bg-orange-50',
      iconColor: 'text-orange-600',
      change: -3,
    },
    {
      title: 'Ingresos',
      value: formatCurrency(0),
      icon: DollarSign,
      iconBg: 'bg-green-50',
      iconColor: 'text-green-600',
      change: 0,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Buenos días, {session?.user.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Aquí está el resumen de hoy</p>
      </div>
      <StatsCards stats={stats} />
    </div>
  )
}
```
