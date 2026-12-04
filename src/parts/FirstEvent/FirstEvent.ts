export interface FirstEvent<Type extends string | number = number> {
  readonly event: unknown
  readonly type: Type
}
