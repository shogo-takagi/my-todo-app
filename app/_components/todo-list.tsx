'use client'

import { useOptimistic, useTransition, useRef } from 'react'
import { ClipboardList } from 'lucide-react'
import { addTodo, toggleTodo, deleteTodo, type Todo } from '@/app/actions/todos'

type OptimisticAction =
  | { type: 'add'; todo: Todo }
  | { type: 'toggle'; id: string }
  | { type: 'delete'; id: string }

function reducer(state: Todo[], action: OptimisticAction): Todo[] {
  switch (action.type) {
    case 'add':
      return [...state, action.todo]
    case 'toggle':
      return state.map(t =>
        t.id === action.id ? { ...t, is_completed: !t.is_completed } : t
      )
    case 'delete':
      return state.filter(t => t.id !== action.id)
  }
}

export function TodoList({ initialTodos }: { initialTodos: Todo[] }) {
  const formRef = useRef<HTMLFormElement>(null)
  const [, startTransition] = useTransition()
  const [optimisticTodos, dispatch] = useOptimistic(initialTodos, reducer)

  const handleAdd = async (formData: FormData) => {
    const title = (formData.get('title') as string).trim()
    if (!title) return
    dispatch({
      type: 'add',
      todo: {
        id: crypto.randomUUID(),
        title,
        is_completed: false,
        created_at: new Date().toISOString(),
      },
    })
    formRef.current?.reset()
    await addTodo(formData)
  }

  const handleToggle = (id: string) => {
    startTransition(async () => {
      dispatch({ type: 'toggle', id })
      await toggleTodo(id)
    })
  }

  const handleDelete = (id: string) => {
    startTransition(async () => {
      dispatch({ type: 'delete', id })
      await deleteTodo(id)
    })
  }

  const remaining = optimisticTodos.filter(t => !t.is_completed).length
  const total = optimisticTodos.length

  return (
    <div>
      {/* 追加フォーム */}
      <form ref={formRef} action={handleAdd} className="flex gap-2 mb-6">
        <input
          name="title"
          type="text"
          required
          placeholder="新しい TODO を入力..."
          className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition min-w-0"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition whitespace-nowrap"
        >
          追加
        </button>
      </form>

      {/* 統計 */}
      {total > 0 && (
        <p className="text-xs text-zinc-500 mb-3 tabular-nums">
          {remaining > 0 ? `${remaining} 件未完了` : 'すべて完了'} / 全 {total} 件
        </p>
      )}

      {/* リスト */}
      {total === 0 ? (
        <div className="py-16 text-center">
          <div className="flex justify-center mb-3">
            <ClipboardList className="w-10 h-10 text-zinc-600" strokeWidth={1.5} />
          </div>
          <p className="text-zinc-400 text-sm font-medium">TODO がありません</p>
          <p className="text-zinc-600 text-xs mt-1">上のフォームから追加してみましょう</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {optimisticTodos.map(todo => (
            <li
              key={todo.id}
              className="flex items-center gap-3 bg-zinc-800/50 border border-zinc-700/40 rounded-xl px-4 py-3 group transition hover:border-zinc-600/60"
            >
              {/* チェックボックス */}
              <button
                type="button"
                onClick={() => handleToggle(todo.id)}
                aria-label={todo.is_completed ? '未完了に戻す' : '完了にする'}
                className={`
                  w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition
                  ${todo.is_completed
                    ? 'bg-indigo-600 border-indigo-600'
                    : 'border-zinc-600 hover:border-indigo-500 bg-transparent'
                  }
                `}
              >
                {todo.is_completed && (
                  <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>

              {/* テキスト */}
              <span
                className={`flex-1 text-sm leading-relaxed transition ${
                  todo.is_completed
                    ? 'line-through text-zinc-500'
                    : 'text-zinc-100'
                }`}
              >
                {todo.title}
              </span>

              {/* 削除ボタン */}
              <button
                type="button"
                onClick={() => handleDelete(todo.id)}
                aria-label="削除"
                className="text-zinc-600 hover:text-red-400 transition p-1 rounded-lg hover:bg-red-950/30 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
