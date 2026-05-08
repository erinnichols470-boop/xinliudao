'use server'
import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { createSession, deleteSession } from '@/lib/session'

export async function register(prevState: unknown, formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!name || !email || !password) return { error: '请填写所有字段' }
  if (password.length < 6) return { error: '密码至少6位' }

  const exists = await prisma.user.findUnique({ where: { email } })
  if (exists) return { error: '该邮箱已注册' }

  const hashed = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({ data: { name, email, password: hashed } })

  await createSession({ userId: user.id, name: user.name, email: user.email })
  redirect('/dashboard')
}

export async function login(prevState: unknown, formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) return { error: '请填写邮箱和密码' }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return { error: '邮箱或密码错误' }

  const ok = await bcrypt.compare(password, user.password)
  if (!ok) return { error: '邮箱或密码错误' }

  await createSession({ userId: user.id, name: user.name, email: user.email })
  redirect('/dashboard')
}

export async function logout() {
  await deleteSession()
  redirect('/login')
}
