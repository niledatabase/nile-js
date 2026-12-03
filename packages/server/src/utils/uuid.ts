export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUUID(val?: string | null): val is string {
  return typeof val === 'string' && UUID_REGEX.test(val);
}

export function assertValidUUID(
  val: string | null | undefined,
  fieldName: string
): string | undefined {
  if (val == null || val === '') {
    return undefined;
  }
  if (!isUUID(val)) {
    throw new Error(`Invalid ${fieldName}: must be a valid UUID`);
  }
  return val;
}
