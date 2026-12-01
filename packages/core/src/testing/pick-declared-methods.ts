export function pickDeclaredMethods<DataType extends string, Methods extends object>(
  dataTypes: readonly DataType[],
  methodNames: Record<DataType, keyof Methods>,
  methods: Methods,
): Partial<Methods> {
  const declared: Partial<Methods> = {};
  for (const dataType of dataTypes) {
    const name = methodNames[dataType];
    declared[name] = methods[name];
  }
  return declared;
}
