export function createCurrentServer(initial: string) {
  let url = initial;
  return {
    get: (): string => url,
    set: (next: string): void => {
      url = next;
    },
  };
}
