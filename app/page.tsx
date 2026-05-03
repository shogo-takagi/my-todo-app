import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/app/actions/auth'
import { TodoList } from '@/app/_components/todo-list'
import type { Todo } from '@/app/actions/todos'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: todos } = await supabase
    .from('todos')
    .select('id, title, is_completed, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* ヘッダー */}
      <header className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <h1 className="text-base font-bold text-white tracking-tight whitespace-nowrap">
            My TODO App
          </h1>
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-zinc-400 text-sm truncate hidden sm:block">
              {user.email}
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="text-sm text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-500 rounded-lg px-3 py-1.5 transition whitespace-nowrap"
              >
                ログアウト
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* メイン */}
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
          <TodoList initialTodos={(todos ?? []) as Todo[]} />
        </div>
      </main>
    </div>
  )
}
