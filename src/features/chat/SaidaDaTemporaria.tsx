import { AlertDialog } from '@astryxdesign/core/AlertDialog'
import { CHAVE_NOVA } from './estadoChat.ts'
import { useSessaoChat } from './hooks.ts'
import { cancelarSaidaDaTemporaria, encerrarTemporaria } from './sessoes.ts'

export function SaidaDaTemporaria() {
  const sessao = useSessaoChat(CHAVE_NOVA)

  return (
    <AlertDialog
      isOpen={sessao.temporaria && sessao.saidaPedida}
      onOpenChange={(aberta) => {
        if (!aberta) cancelarSaidaDaTemporaria()
      }}
      title="Encerrar o Chat Temporário?"
      description="As mensagens desta conversa somem desta tela e não ficam no histórico."
      cancelLabel="Cancelar"
      actionLabel="Encerrar"
      onAction={encerrarTemporaria}
    />
  )
}
