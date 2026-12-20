export class ResumeError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "ResumeError";
    this.code = code;
  }
}
