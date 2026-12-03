export function declaresMethod<DataType extends string, Method extends PropertyKey>(
  provider: { readonly capabilities: { readonly dataTypes: readonly DataType[] } } & Partial<Record<Method, unknown>>,
  dataType: DataType,
  methodNames: Record<DataType, Method>,
): boolean {
  return provider.capabilities.dataTypes.includes(dataType) && provider[methodNames[dataType]] !== undefined;
}
