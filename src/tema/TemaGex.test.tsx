import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { TemaEscuro, TemaGex, useModoTema, type ModoTema } from './index.ts'

const CHAVE = 'athena.tema'

function Troca({ para }: { para: ModoTema }) {
  const { modo, definirModo } = useModoTema()
  return <button onClick={() => definirModo(para)}>{modo}</button>
}

function modoDaPagina() {
  return document.documentElement.getAttribute('data-theme')
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.localStorage.clear()
})

test('sem modo salvo, o tema abre no escuro', () => {
  render(<TemaGex>conteúdo</TemaGex>)

  expect(modoDaPagina()).toBe('dark')
})

test('valor salvo inválido cai no escuro', () => {
  window.localStorage.setItem(CHAVE, 'roxo')
  render(<TemaGex>conteúdo</TemaGex>)

  expect(modoDaPagina()).toBe('dark')
})

test('com o armazenamento bloqueado, o tema abre no escuro', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('bloqueado')
  })
  render(<TemaGex>conteúdo</TemaGex>)

  expect(modoDaPagina()).toBe('dark')
})

test('definirModo aplica na tela mesmo sem conseguir gravar', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('bloqueado')
  })
  render(
    <TemaGex>
      <Troca para="light" />
    </TemaGex>,
  )

  fireEvent.click(screen.getByRole('button'))

  expect(modoDaPagina()).toBe('light')
  expect(screen.getByRole('button').textContent).toBe('light')
})

test('o tema abre no modo salvo', () => {
  window.localStorage.setItem(CHAVE, 'light')
  render(
    <TemaGex>
      <Troca para="dark" />
    </TemaGex>,
  )

  expect(modoDaPagina()).toBe('light')
  expect(screen.getByRole('button').textContent).toBe('light')
})

test('modo do sistema não força claro nem escuro', () => {
  window.localStorage.setItem(CHAVE, 'system')
  render(<TemaGex>conteúdo</TemaGex>)

  expect(modoDaPagina()).toBeNull()
})

test('definirModo grava a escolha e aplica na hora', () => {
  render(
    <TemaGex>
      <Troca para="light" />
    </TemaGex>,
  )

  fireEvent.click(screen.getByRole('button'))

  expect(window.localStorage.getItem(CHAVE)).toBe('light')
  expect(modoDaPagina()).toBe('light')
  expect(screen.getByRole('button').textContent).toBe('light')
})

test('TemaEscuro fica escuro dentro de um tema claro', () => {
  window.localStorage.setItem(CHAVE, 'light')
  render(
    <TemaGex>
      <TemaEscuro>
        <span>dentro</span>
      </TemaEscuro>
    </TemaGex>,
  )

  expect(modoDaPagina()).toBe('light')
  expect(screen.getByText('dentro').closest('[data-theme]')?.getAttribute('data-theme')).toBe('dark')
})
