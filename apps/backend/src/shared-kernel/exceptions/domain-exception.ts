export class DomainException extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number = 400,
    public readonly invalidParams?: { name: string; reason: string }[],
  ) {
    super(message);
    this.name = 'DomainException';
  }
}
