'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { signup } from '@/app/actions/auth'
import type { AuthState } from '@/app/actions/auth'
import { AppHeader } from '@/app/_components/app-header'
import { PasswordInput } from '@/app/_components/password-input'

async function signupWithConfirm(prevState: AuthState, formData: FormData): Promise<AuthState> {
  const password = formData.get('password') as string
  const confirm = formData.get('confirm') as string
  if (password !== confirm) {
    return { error: 'パスワードが一致しません' }
  }
  return signup(prevState, formData)
}

export default function SignupPage() {
  const [state, action, pending] = useActionState(signupWithConfirm, undefined)

  return (
    <>
      <AppHeader />
      <div className="flex-1 bg-zinc-950 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="bg-zinc-900 rounded-2xl shadow-2xl p-8 border border-zinc-800">
            <h1 className="text-2xl font-bold text-white mb-2">新規登録</h1>
            <p className="text-zinc-400 text-sm mb-8">新しいアカウントを作成してください</p>

            <form action={action} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-sm font-medium text-zinc-300">
                  メールアドレス
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="password" className="text-sm font-medium text-zinc-300">
                  パスワード
                </label>
                <PasswordInput id="password" name="password" autoComplete="new-password" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="confirm" className="text-sm font-medium text-zinc-300">
                  パスワード（確認用）
                </label>
                <PasswordInput id="confirm" name="confirm" autoComplete="new-password" />
              </div>

              {'error' in (state ?? {}) && (
                <p className="text-sm text-red-400 bg-red-950/50 border border-red-900 rounded-lg px-4 py-2.5">
                  {(state as { error: string }).error}
                </p>
              )}

              <button
                type="submit"
                disabled={pending}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition mt-1"
              >
                {pending ? '登録中...' : 'アカウントを作成'}
              </button>
            </form>

            <p className="text-center text-zinc-500 text-sm mt-6">
              すでにアカウントをお持ちですか？{' '}
              <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition">
                ログイン
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
