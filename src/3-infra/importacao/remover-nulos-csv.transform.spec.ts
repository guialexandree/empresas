import { Readable, Writable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { RemoverNulosCsvTransform } from '@/3-infra/importacao/remover-nulos-csv.transform'

describe('limpeza do CSV antes da importação', () => {
  it('remove NUL entre campos e preserva os demais bytes Latin-1', async () => {
    const cleaner = new RemoverNulosCsvTransform()
    const output: Buffer[] = []
    const sink = new Writable({
      write(chunk: Buffer, _encoding, callback) {
        output.push(Buffer.from(chunk))
        callback()
      },
    })

    await pipeline(
      Readable.from([
        Buffer.from([0x22, 0xe7, 0x00]),
        Buffer.from([0x22, 0x3b, 0x00, 0x31, 0x0a]),
      ]),
      cleaner,
      sink,
    )

    expect(Buffer.concat(output)).toEqual(
      Buffer.from([0x22, 0xe7, 0x22, 0x3b, 0x31, 0x0a]),
    )
    expect(cleaner.removed).toBe(2)
  })
})
