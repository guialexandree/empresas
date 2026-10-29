import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'

export abstract class IUnitOfWork {
  abstract manager: EntityManager
  abstract transaction<T>(
    callback: (uow: IUnitOfWork) => Promise<T>,
  ): Promise<T>
}

@Injectable()
export class TypeOrmUnitOfWork implements IUnitOfWork {
  constructor(
    private readonly dataSource: DataSource,
    public readonly manager: EntityManager = dataSource.manager,
  ) {}
  transaction<T>(callback: (uow: IUnitOfWork) => Promise<T>): Promise<T> {
    return this.dataSource.transaction((manager) =>
      callback(new TypeOrmUnitOfWork(this.dataSource, manager)),
    )
  }
}
