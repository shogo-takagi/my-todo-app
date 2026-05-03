'use server'

import { refresh } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type Todo = {
  id: string
  title: string
  is_completed: boolean
  created_at: string
}

export async function addTodo(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const title = (formData.get('title') as string | null)?.trim()
  if (!title) return

  const { error } = await supabase.from('todos').insert({ title, user_id: user.id })
  if (error) throw new Error('TODO の追加に失敗しました')

  refresh()
}

export async function toggleTodo(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data: todo, error: fetchError } = await supabase
    .from('todos')
    .select('is_completed')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (fetchError || !todo) return

  const { error } = await supabase
    .from('todos')
    .update({ is_completed: !todo.is_completed })
    .eq('id', id)
    .eq('user_id', user.id)
  if (error) throw new Error('TODO の更新に失敗しました')

  refresh()
}

export async function deleteTodo(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase.from('todos').delete().eq('id', id).eq('user_id', user.id).select('id')
  if (error) throw new Error('TODO の削除に失敗しました')
  if (!data || data.length === 0) throw new Error('TODO の削除に失敗しました')

  refresh()
}
