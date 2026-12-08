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
        { uf: 'SP', ufsExcluidas: 'PR' },
        { type: 'query', metatype },
      )
      const multiple = await pipe.transform(
        { uf: ['SP', 'RJ'], ufsExcluidas: ['SP', 'PR'] },
        { type: 'query', metatype },
      )

      expect(single.uf).toEqual(['SP'])
      expect(multiple.uf).toEqual(['SP', 'RJ'])
      expect(single.ufsExcluidas).toEqual(['PR'])
      expect(multiple.ufsExcluidas).toEqual(['SP', 'PR'])
    },
  )

  it.each([GetEmpresasFilters, GetEstabelecimentosFilters])(
    'aceita CNAEs principais excluídos na listagem %p',
    async (metatype) => {
      const single = await pipe.transform(
        { cnaesExcluidos: '4711301' },
        { type: 'query', metatype },
      )
      const multiple = await pipe.transform(
        { cnaesExcluidos: ['4711301', '6201501'] },
        { type: 'query', metatype },
      )

      expect(single.cnaesExcluidos).toEqual(['4711301'])
      expect(multiple.cnaesExcluidos).toEqual(['4711301', '6201501'])
    },
  )

  it.each([GetEmpresasFilters, GetEstabelecimentosFilters])(
    'aceita um prefixo numérico de CNPJ básico na listagem %p',
    async (metatype) => {
      const filters = await pipe.transform(
        { prefixoCnpjBasicoExcluido: '00000' },
        { type: 'query', metatype },
      )

      expect(filters.prefixoCnpjBasicoExcluido).toBe('00000')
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
    await expect(
      pipe.transform(
        { ufsExcluidas: ['SP', 'XYZ'] },
        { type: 'query', metatype: GetEmpresasFilters },
      ),
    ).rejects.toThrow(BadRequestException)
    await expect(
      pipe.transform(
        { cnaesExcluidos: ['4711301', '123'] },
        { type: 'query', metatype: GetEstabelecimentosFilters },
      ),
    ).rejects.toThrow(BadRequestException)
    await expect(
      pipe.transform(
        { prefixoCnpjBasicoExcluido: '00000%' },
        { type: 'query', metatype: GetEmpresasFilters },
      ),
    ).rejects.toThrow(BadRequestException)
    await expect(
      pipe.transform(
        { prefixoCnpjBasicoExcluido: '123456789' },
        { type: 'query', metatype: GetEstabelecimentosFilters },
      ),
    ).rejects.toThrow(BadRequestException)
  })

  it('valida filtros aninhados da prévia, inclusive o limite de listas', async () => {
    const preview = await pipe.transform(
      {
        filters: {
          uf: 'SP',
          ufsExcluidas: ['PR', 'RJ'],
          cnaesExcluidos: ['4711301', '6201501'],
          prefixoCnpjBasicoExcluido: '00000',
          possuiEmail: true,
        },
      },
      { type: 'body', metatype: PreviaExportacaoDto },
    )
    expect(preview.filters).toMatchObject({
      uf: ['SP'],
      ufsExcluidas: ['PR', 'RJ'],
      cnaesExcluidos: ['4711301', '6201501'],
      prefixoCnpjBasicoExcluido: '00000',
      possuiEmail: true,
    })

    await expect(
      pipe.transform(
        { filters: { uf: Array(101).fill('SP') } },
        { type: 'body', metatype: PreviaExportacaoDto },
      ),
    ).rejects.toThrow(BadRequestException)
    await expect(
      pipe.transform(
        { filters: { ufsExcluidas: Array(101).fill('SP') } },
        { type: 'body', metatype: PreviaExportacaoDto },
      ),
    ).rejects.toThrow(BadRequestException)
    await expect(
      pipe.transform(
        { filters: { cnaesExcluidos: Array(101).fill('4711301') } },
        { type: 'body', metatype: PreviaExportacaoDto },
      ),
    ).rejects.toThrow(BadRequestException)
  })
})
