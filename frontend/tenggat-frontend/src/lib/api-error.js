/** Galat dari API ({ "error": "..." }). `status` 0 berarti API tidak bisa dihubungi. */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}
