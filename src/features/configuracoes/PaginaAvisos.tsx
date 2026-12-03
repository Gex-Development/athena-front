import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import { ArrowTopRightOnSquareIcon, PlusIcon } from '@heroicons/react/24/outline'
import type { ColunaDaMoldura } from './moldura.ts'
import { MolduraPagina } from './MolduraPagina.tsx'
import { ROTA_PAINEL_ALERTAS } from './rotas.ts'
import { SecaoConfiguracao } from './SecaoConfiguracao.tsx'
import { TabelaSemRota } from './TabelaSemRota.tsx'

const COLUNAS: ColunaDaMoldura[] = [
  { key: 'aviso', header: 'Aviso' },
  { key: 'tipo', header: 'Tipo' },
  { key: 'situacao', header: 'Situação' },
  { key: 'criadoEm', header: 'Criado em' },
  { key: 'validoAte', header: 'Válido até' },
]

export default function PaginaAvisos() {
  return (
    <MolduraPagina
      titulo="Avisos"
      descricao="Recados que aparecem no topo do chat para toda a equipe."
      larguraConteudo={960}
      acoes={
        <Button
          label="Novo Aviso"
          variant="primary"
          icon={<Icon icon={PlusIcon} size="sm" />}
          isDisabled
          tooltip="Ainda não disponível no servidor."
        />
      }
    >
      <VStack gap={8}>
        <VStack gap={3}>
          <Heading level={3} accessibilityLevel={2}>
            Avisos Criados
          </Heading>
          <TabelaSemRota
            rotulo="Avisos Criados"
            colunas={COLUNAS}
            descricao="O servidor ainda não guarda avisos. Criar, ligar, editar e apagar ficam disponíveis aqui quando essa função existir."
            dentroDeSecao
          />
        </VStack>
        <SecaoConfiguracao
          titulo="Alertas do Agente"
          descricao="Falhas, latência e custo do agente, com alerta por e-mail."
        >
          <Text color="secondary">
            Os alertas ficam em um painel próprio do servidor, que abre em outra aba. A lista de alertas ainda não
            chega em dados para esta tela, e o teste de alerta também é feito por lá.
          </Text>
          <HStack>
            <Button
              label="Abrir Painel de Alertas"
              href={ROTA_PAINEL_ALERTAS}
              target="_blank"
              rel="noopener noreferrer"
              endContent={<Icon icon={ArrowTopRightOnSquareIcon} size="sm" />}
            />
          </HStack>
        </SecaoConfiguracao>
      </VStack>
    </MolduraPagina>
  )
}
