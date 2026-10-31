import { Transform, TransformCallback } from 'node:stream'

export class RemoverNulosCsvTransform extends Transform {
  removed = 0

  override _transform(
    chunk: Buffer,
    _encoding: BufferEncoding,
    callback: TransformCallback,
  ): void {
    if (!chunk.includes(0)) {
      callback(null, chunk)
      return
    }

    const clean = Buffer.from(
      chunk.toString('latin1').replaceAll('\0', ''),
      'latin1',
    )
    this.removed += chunk.length - clean.length
    callback(null, clean)
  }
}
