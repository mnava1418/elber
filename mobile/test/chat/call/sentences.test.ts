import { SentenceSplitter, speakable } from '../../../src/chat/call/sentences'

describe('speakable', () => {
  it('drops the Markdown, the citations and the links', () => {
    expect(speakable('Habrá **lluvia** el _sábado_ [1][2].')).toBe('Habrá lluvia el sábado.')
    expect(speakable('## Pronóstico')).toBe('Pronóstico')
    expect(speakable('- Lleva `paraguas`')).toBe('Lleva paraguas')
    expect(speakable('Mira [Open-Meteo](https://open-meteo.com) o https://smn.mx')).toBe('Mira Open-Meteo o')
  })

  it('reads a table row as a list and skips its separator', () => {
    expect(speakable('| Sábado | 23 °C |')).toBe('Sábado, 23 °C')
    expect(speakable('| --- | ---: |')).toBe('')
  })

  it("doesn't read the emojis", () => {
    expect(speakable('¡Qué gusto 😊! Vamos 👍🏽 con todo 👨‍👩‍👧 ❤️.')).toBe('¡Qué gusto! Vamos con todo.')
    expect(speakable('🇲🇽 Son 3 series de 10')).toBe('Son 3 series de 10')
    expect(speakable('😊')).toBe('')
  })

  it('leaves the underscores inside a word', () => {
    expect(speakable('usa snake_case aquí')).toBe('usa snake_case aquí')
  })
})

describe('SentenceSplitter', () => {
  it('gives each sentence once, as the answer grows', () => {
    const splitter = new SentenceSplitter()
    const first = 'Este fin de semana se espera clima templado.'
    const second = 'El domingo será mucho más seco y soleado.'
    expect(splitter.push('Este fin de semana se', false)).toEqual([])
    // The period could still be "3.5": it waits for the space.
    expect(splitter.push(first, false)).toEqual([])
    expect(splitter.push(`${first} El dom`, false)).toEqual([first])
    expect(splitter.push(`${first} ${second}`, true)).toEqual([second])
  })

  it('joins short sentences with the next one', () => {
    const splitter = new SentenceSplitter()
    expect(splitter.push('¡Claro! Son 3.5 kilómetros desde tu casa hasta el parque. ', false)).toEqual([
      '¡Claro! Son 3.5 kilómetros desde tu casa hasta el parque.',
    ])
  })

  it('says a short answer when it ends', () => {
    expect(new SentenceSplitter().push('Sí.', true)).toEqual(['Sí.'])
  })

  it('ends list items with a period and skips code blocks', () => {
    const answer = '- Lleva paraguas\n- Sal temprano\n```js\nconst x = 1\n```\nListo'
    expect(new SentenceSplitter().push(answer, true)).toEqual(['Lleva paraguas. Sal temprano. Listo.'])
  })

  it("cuts a very long sentence to fit the backend's limit, without losing words", () => {
    const long = `${'palabra '.repeat(200).trim()}.`
    const pieces = new SentenceSplitter().push(long, true)
    expect(pieces.length).toBeGreaterThan(1)
    expect(pieces.every((p) => p.length <= 900)).toBe(true)
    expect(pieces.join(' ')).toBe(long)
  })
})
