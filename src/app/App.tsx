import { LinkProvider } from '@astryxdesign/core/Link'
import { Center } from '@astryxdesign/core/Center'
import { Spinner } from '@astryxdesign/core/Spinner'
import { ToastViewport } from '@astryxdesign/core/Toast'
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { ExigeAdmin, ExigeSessao } from '../auth/index.ts'
import { Login } from '../auth/Login.tsx'
import { TemaEscuro } from '../tema/index.ts'
import { Idioma } from './Idioma.tsx'
import { Inicio } from './Inicio.tsx'
import { LimiteDeErro } from './LimiteDeErro.tsx'
import { LinkRoteado } from './LinkRoteado.tsx'
import { PaginaNaoEncontrada } from './PaginaNaoEncontrada.tsx'
import { Shell } from './Shell.tsx'

const PaginaChat = lazy(() => import('../features/chat/PaginaChat.tsx'))
const PaginaPainelConversa = lazy(() => import('../features/conversa/PaginaPainelConversa.tsx'))
const PaginaVisaoGeral = lazy(() => import('../features/command-center/visao-geral/PaginaVisaoGeral.tsx'))
const PaginaFila = lazy(() => import('../features/command-center/fila/PaginaFila.tsx'))
const PaginaQualidade = lazy(() => import('../features/command-center/qualidade/PaginaQualidade.tsx'))
const PaginaControle = lazy(() => import('../features/command-center/controle/PaginaControle.tsx'))
const PaginaMemoriaEquipe = lazy(() => import('../features/command-center/conhecimento/PaginaMemoriaEquipe.tsx'))
const PaginaPlanilhas = lazy(() => import('../features/command-center/conhecimento/PaginaPlanilhas.tsx'))
const PaginaTaxonomia = lazy(() => import('../features/command-center/conhecimento/PaginaTaxonomia.tsx'))
const PaginaAnalistas = lazy(() => import('../features/configuracoes/PaginaAnalistas.tsx'))
const PaginaModelos = lazy(() => import('../features/configuracoes/PaginaModelos.tsx'))
const PaginaAvisos = lazy(() => import('../features/configuracoes/PaginaAvisos.tsx'))
const PaginaIntegracoes = lazy(() => import('../features/configuracoes/PaginaIntegracoes.tsx'))
const PaginaMinhaConta = lazy(() => import('../features/configuracoes/conta/PaginaMinhaConta.tsx'))
const PaginaExemploTema = lazy(() => import('../features/configuracoes/conta/PaginaExemploTema.tsx'))
const PaginaMemoriaPessoal = lazy(() => import('../features/configuracoes/conta/PaginaMemoriaPessoal.tsx'))
const PaginaBoasVindas = lazy(() => import('../auth/PaginaBoasVindas.tsx'))
const PaginaAcessoDesativado = lazy(() => import('../auth/PaginaAcessoDesativado.tsx'))

const carregando = (
  <Center height="100dvh">
    <Spinner size="lg" aria-label="Carregando" />
  </Center>
)

export function App() {
  const { pathname } = useLocation()

  return (
    <Idioma>
      <LinkProvider component={LinkRoteado}>
        <ToastViewport position="bottomEnd">
          <LimiteDeErro altura="100dvh" chave={pathname}>
            <Suspense fallback={carregando}>
              <Routes>
                <Route
                  path="/login"
                  element={
                    <TemaEscuro>
                      <Login />
                    </TemaEscuro>
                  }
                />
                <Route path="/acesso-desativado" element={<PaginaAcessoDesativado />} />
                <Route element={<ExigeSessao />}>
                  <Route path="/boas-vindas" element={<PaginaBoasVindas />} />
                  <Route path="/painel-conversa" element={<PaginaPainelConversa />} />
                  <Route element={<Shell />}>
                    <Route index element={<Inicio />} />
                    <Route path="chat" element={<PaginaChat />} />
                    <Route path="chat/:conversaId" element={<PaginaChat />} />
                    <Route path="conta" element={<PaginaMinhaConta />} />
                    <Route path="conta/tema" element={<PaginaExemploTema />} />
                    <Route path="memoria" element={<PaginaMemoriaPessoal />} />
                    <Route element={<ExigeAdmin />}>
                      <Route path="command-center">
                        <Route index element={<Navigate to="visao-geral" replace />} />
                        <Route path="visao-geral" element={<PaginaVisaoGeral />} />
                        <Route path="fila" element={<PaginaFila />} />
                        <Route path="qualidade" element={<PaginaQualidade />} />
                        <Route path="controle" element={<PaginaControle />} />
                      </Route>
                      <Route path="conhecimento">
                        <Route index element={<Navigate to="memoria" replace />} />
                        <Route path="memoria" element={<PaginaMemoriaEquipe />} />
                        <Route path="planilhas" element={<PaginaPlanilhas />} />
                        <Route path="taxonomia" element={<PaginaTaxonomia />} />
                      </Route>
                      <Route path="configuracoes">
                        <Route index element={<Navigate to="analistas" replace />} />
                        <Route path="analistas" element={<PaginaAnalistas />} />
                        <Route path="modelos" element={<PaginaModelos />} />
                        <Route path="avisos" element={<PaginaAvisos />} />
                        <Route path="integracoes" element={<PaginaIntegracoes />} />
                      </Route>
                    </Route>
                    <Route path="*" element={<PaginaNaoEncontrada />} />
                  </Route>
                </Route>
              </Routes>
            </Suspense>
          </LimiteDeErro>
        </ToastViewport>
      </LinkProvider>
    </Idioma>
  )
}
