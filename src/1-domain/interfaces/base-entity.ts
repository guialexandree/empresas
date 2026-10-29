export abstract class BaseEntity<TId = string | number> {
  protected constructor(public readonly id?: TId) {}

  get isNew(): boolean {
    return this.id === undefined || this.id === null
  }

  equals(other?: BaseEntity<TId> | null): boolean {
    if (!other) return false
    if (this === other) return true

    if (this.isNew || other.isNew) {
      return false
    }

    return this.id === other.id
  }
}
