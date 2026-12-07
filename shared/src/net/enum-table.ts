import { NetDecodeError } from './decode-error';

export interface EnumTable<Value extends string> {
  readonly size: number;
  readonly indexOf: (value: Value) => number;
  readonly valueAt: (index: number) => Value;
}

type MissingValues<Value extends string, Listed extends string> = [Value] extends [Listed]
  ? []
  : [missing: Exclude<Value, Listed>];

export function enumTable<Value extends string>(label: string) {
  return <const Values extends readonly Value[]>(
    values: Values,
    ..._missing: MissingValues<Value, Values[number]>
  ): EnumTable<Value> => {
    const indexByValue = new Map<string, number>();
    values.forEach((value, index) => {
      indexByValue.set(value, index);
    });
    return {
      size: values.length,
      indexOf: (value) => {
        const index = indexByValue.get(value);
        if (index === undefined) {
          throw new Error(`net encode: "${value}" is not a known ${label}`);
        }
        return index;
      },
      valueAt: (index) => {
        const value = values[index];
        if (value === undefined) {
          throw new NetDecodeError(`${label} index ${index} is out of range`);
        }
        return value;
      },
    };
  };
}
