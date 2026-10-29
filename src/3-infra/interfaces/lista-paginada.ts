export interface ListaPaginada<T> {
  pagina: number
  tamanhoPagina: number
  totalRegistros: number
  lista: T[]
}
