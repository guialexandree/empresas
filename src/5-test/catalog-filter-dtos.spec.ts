import { BadRequestException, ValidationPipe } from '@nestjs/common'
import { GetEmpresasFilters } from '@/2-application/empresa/queries/get-empresas/get-empresas.filters'
import { GetEstabelecimentosFilters } from '@/2-application/estabelecimento/queries/get-estabelecimentos/get-estabelecimentos.filters'
import { PreviaExportacaoDto } from '@/2-application/exportacao/queries/get-previa-exportacao/get-previa-exportacao.dto'

describe('filtros de catálogo na entrada HTTP', () => {
  const pipe = new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  })

  it.each([GetEmpresasFilters, GetEstabelecimentosFilters])(
    'aceita UF única e múltipla na listagem %p',
    async (metatype) => {
      const single = await pipe.transform(
        { uf: 'SP' },
        { type: 'query', metatype },
      )
      const multiple = await pipe.transform(
        { uf: ['SP', 'RJ'] },
        { type: 'query', metatype },
      )

      expect(single.uf).toEqual(['SP'])
      expect(multiple.uf).toEqual(['SP', 'RJ'])
    },
  )

  it('rejeita códigos inválidos e filtros desconhecidos na listagem', async () => {
    await expect(
      pipe.transform(
        { cnpj: '123' },
        { type: 'query', metatype: GetEmpresasFilters },
      ),
    ).rejects.toThrow(BadRequestException)
    await expect(
      pipe.transform(
        { sql: 'DROP TABLE' },
        { type: 'query', metatype: GetEstabelecimentosFilters },
      ),
    ).rejects.toThrow(BadRequestException)
  })

  it('valida filtros aninhados da prévia, inclusive o limite de listas', async () => {
    const preview = await pipe.transform(
      { filters: { uf: 'SP', possuiEmail: true } },
      { type: 'body', metatype: PreviaExportacaoDto },
    )
    expect(preview.filters).toMatchObject({ uf: ['SP'], possuiEmail: true })

    await expect(
      pipe.transform(
        { filters: { uf: Array(101).fill('SP') } },
        { type: 'body', metatype: PreviaExportacaoDto },
      ),
    ).rejects.toThrow(BadRequestException)
  })
})
