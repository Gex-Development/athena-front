import { Navigate, useLocation } from 'react-router'
import { useSessao } from '../auth/index.ts'
import { ROTA_INICIAL } from './navegacao.ts'

const ROTA_INTEGRACOES = '/configuracoes/integracoes'

export function Inicio() {
  const { usuario } = useSessao()
  const { search } = useLocation()
  const voltaDasPlanilhas = new URLSearchParams(search).has('planilhas')
  if (voltaDasPlanilhas && usuario.papel === 'admin') return <Navigate to={`${ROTA_INTEGRACOES}${search}`} replace />
  return <Navigate to={ROTA_INICIAL[usuario.papel]} replace />
}
