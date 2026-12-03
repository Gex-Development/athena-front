import { SecaoQualidade } from './SecaoQualidade.tsx'
import { SemRota } from './SemRota.tsx'

export function SecaoIncertas() {
  return (
    <SecaoQualidade
      titulo="Respostas Incertas"
      descricao="Porcentagem de respostas incertas entre as respostas da IA."
    >
      <SemRota descricao="O servidor ainda não calcula a porcentagem de respostas incertas. O número aparece aqui assim que a rota existir." />
    </SecaoQualidade>
  )
}
