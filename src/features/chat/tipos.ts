import type { Esquemas } from '../../api/index.ts'
import type { paths } from '../../api/generated/esquema.d.ts'
import type { Consulta } from '../../componentes/index.ts'
import type { AvisoEnvio } from './avisos.ts'

export type Conversa = Esquemas['ConversaAthena']

export type Mensagem = Esquemas['MensagemAthena']

export type PedidoChat = paths['/chat']['post']['requestBody']['content']['application/json']

export type ConversaComMensagens =
  paths['/conversations/{id}']['get']['responses'][200]['content']['application/json']

export type SituacaoEtapa = 'pendente' | 'andando' | 'concluida' | 'falhou'

export type Etapa = {
  id: string
  rotulo: string
  situacao: SituacaoEtapa
  tipo: string | null
}

export type EstadoTurno = 'enviando' | 'transmitindo' | 'concluido' | 'parado' | 'erro'

export type Turno = {
  chave: string
  pergunta: string
  enviadaEm: string
  idPergunta: string | null
  idResposta: string | null
  etapas: Etapa[]
  texto: string
  estado: EstadoTurno
  respondidaEm: string | null
  erro: string | null
}

export type Historico = Consulta<ConversaComMensagens> | { estado: 'dispensado' } | { estado: 'nao-encontrada' }

export type SessaoChat = {
  conversaId: string | null
  temporaria: boolean
  turnos: Turno[]
  historico: Historico
  aviso: AvisoEnvio | null
  saidaPedida: boolean
}

export type EstadoDaResposta = 'transmitindo' | 'concluido' | 'parado' | 'erro' | 'pendente'
