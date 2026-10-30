import { Module } from '@nestjs/common'
import { EmpresaController } from '@/4-presentation/controllers/empresa/empresa.controller'
import { GetEmpresaQueryHandler } from '@/2-application/empresa/queries/get-empresa/get-empresa.query'
import { GetEmpresasQueryHandler } from '@/2-application/empresa/queries/get-empresas/get-empresas.query'

@Module({
  controllers: [EmpresaController],
  providers: [GetEmpresaQueryHandler, GetEmpresasQueryHandler],
})
export class EmpresaModule {}
