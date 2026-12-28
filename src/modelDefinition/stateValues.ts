import { DataEntry, DataType, StateDataType } from 'url-safe-bitpacking';
import { parserObjects } from './model';

export type Values = number | boolean | { s: number | boolean; v?: Values | Values[] } | { [name: string]: Values } | Values[];

const isEntry = (node: any): node is DataEntry => node?.type !== undefined && node?.internalName !== undefined;
const isSelector = (node: any) => isEntry(node?.s) && node.v !== undefined;

/** The plain values of a state (or a part of it), without the information on how they are stored */
export const getValues = (node: any): any => {
  if (isEntry(node)) return node.value;
  if (isSelector(node)) return { s: node.s.value, v: getValues(node.v) };
  if (Array.isArray(node)) return node.map(getValues);
  return Object.fromEntries(Object.entries(node).map(([name, child]) => [name, getValues(child)]));
};

/** Rounds to what a link can store, so the image on screen is exactly the one that gets shared */
const toStoredValue = (entry: DataEntry, value: any) => (entry.type === DataType.FLOAT ? Number(value.toFixed(Math.max(entry.precision, 0))) : value);

type Changes = { selectors: DataEntry[]; entries: DataEntry[] };

const collectChanges = (node: any, values: any, changes: Changes) => {
  if (node === undefined || values === undefined) return;
  if (isEntry(node)) {
    const value = toStoredValue(node, values);
    if (node.value !== value) changes.entries.push({ ...node, value } as DataEntry);
  } else if (isSelector(node)) {
    // what is below a selector only exists once the selector has its new value
    if (node.s.value !== values.s) changes.selectors.push({ ...node.s, value: values.s });
    else collectChanges(node.v, values.v, changes);
  } else Object.keys(values).forEach((key) => collectChanges(node[key], values[key], changes));
};

/** Applies (a part of) the plain values to a state. Values that are left out stay as they are */
export const setValues = (state: StateDataType, values: Values): StateDataType => {
  const changes: Changes = { selectors: [], entries: [] };
  collectChanges(state, values, changes);
  if (changes.selectors.length) return setValues(parserObjects.updater(state, changes.selectors), values);
  return changes.entries.length ? parserObjects.updater(state, changes.entries) : state;
};
