import { Navigate, Outlet } from 'react-router'
import { useSessao } from './contexto-sessao.ts'

export function ExigeAdmin() {
  const { usuario } = useSessao()
  if (usuario.papel !== 'admin') return <Navigate to="/chat" replace />
  return <Outlet />
}
